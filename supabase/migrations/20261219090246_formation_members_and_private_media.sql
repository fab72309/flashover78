-- Additive, isolated formation membership and media access; existing app untouched.
create schema if not exists formation_private;
revoke all on schema formation_private from public, anon;
grant usage on schema formation_private to authenticated;
create table public.formation_members (
 id uuid primary key references auth.users(id) on delete cascade,
 email text not null unique, name text not null default '',
 role text not null check(role in ('admin','designer','learner')),
 active boolean not null default true, created_at timestamptz not null default now()
);
alter table public.formation_members enable row level security;
create table public.formation_invites (
 email text primary key, name text not null default '',
 role text not null check(role in ('admin','designer','learner')),
 active boolean not null default true, created_at timestamptz not null default now()
);
alter table public.formation_invites enable row level security;
create table public.formation_media_access (
 course_id text not null,path text not null,user_id uuid not null references auth.users(id) on delete cascade,
 granted_by uuid not null references auth.users(id), primary key(course_id,path,user_id,granted_by)
);
alter table public.formation_media_access enable row level security;
create function formation_private.role() returns text language sql stable security definer set search_path='' as $$
 select role from public.formation_members where id=(select auth.uid()) and active
$$;
revoke all on function formation_private.role() from public,anon;
grant execute on function formation_private.role() to authenticated;
create policy formation_members_read on public.formation_members for select to authenticated using (id=(select auth.uid()) or (select formation_private.role()) in ('admin','designer'));
create policy formation_invites_read on public.formation_invites for select to authenticated using ((select formation_private.role())='admin');
create policy formation_media_access_read on public.formation_media_access for select to authenticated using (user_id=(select auth.uid()) or (select formation_private.role())='admin');
grant select on public.formation_members,public.formation_invites,public.formation_media_access to authenticated;
revoke all on public.formation_members,public.formation_invites,public.formation_media_access from anon;
create function formation_private.set_member(p_email text,p_name text,p_role text,p_active boolean) returns void language plpgsql security definer set search_path='' as $$
declare target uuid; normalized text:=lower(trim(p_email));
begin
 if (select formation_private.role()) is distinct from 'admin' then raise exception 'Accès refusé'; end if;
 if normalized !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(normalized)>254 or p_role not in ('admin','designer','learner') then raise exception 'Données invalides'; end if;
 select id into target from auth.users where lower(email)=normalized;
 if target is not null then
  if target=auth.uid() and (p_role<>'admin' or not p_active) then raise exception 'Votre propre accès administrateur doit être conservé'; end if;
  insert into public.formation_members(id,email,name,role,active) values(target,normalized,left(p_name,160),p_role,p_active)
  on conflict(id) do update set email=excluded.email,name=excluded.name,role=excluded.role,active=excluded.active;
 else
  insert into public.formation_invites(email,name,role,active) values(normalized,left(p_name,160),p_role,p_active)
  on conflict(email) do update set name=excluded.name,role=excluded.role,active=excluded.active;
 end if;
end $$;
revoke all on function formation_private.set_member(text,text,text,boolean) from public,anon;
grant execute on function formation_private.set_member(text,text,text,boolean) to authenticated;
create function public.formation_set_member(p_email text,p_name text,p_role text,p_active boolean) returns void language sql security invoker set search_path='' as $$select formation_private.set_member(p_email,p_name,p_role,p_active)$$;
revoke all on function public.formation_set_member(text,text,text,boolean) from public,anon;
grant execute on function public.formation_set_member(text,text,text,boolean) to authenticated;
create function formation_private.claim_invite() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.formation_members(id,email,name,role,active)
 select new.id,lower(new.email),i.name,i.role,i.active from public.formation_invites i where i.email=lower(new.email) and i.active
 on conflict(id) do nothing;
 return new;
end $$;
revoke all on function formation_private.claim_invite() from public,anon,authenticated;
create trigger formation_claim_invite after insert on auth.users for each row execute function formation_private.claim_invite();
create function public.formation_is_invited(p_email text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.formation_invites where email=lower(trim(p_email)) and active)
$$;
revoke all on function public.formation_is_invited(text) from public;
grant execute on function public.formation_is_invited(text) to anon,authenticated;
create function formation_private.sync_media(p_course_id text,p_paths text[],p_user_ids uuid[]) returns void language plpgsql security definer set search_path='' as $$
declare r text := formation_private.role(); p text;
begin
 if r is null or r not in ('admin','designer') then raise exception 'Accès refusé'; end if;
 if length(p_course_id)>80 or cardinality(p_paths)>2000 or cardinality(p_user_ids)>2000 then raise exception 'Limite dépassée'; end if;
 foreach p in array p_paths loop
  if r<>'admin' and not exists(select 1 from storage.objects where bucket_id='formation-media' and name=p and owner_id=auth.uid()::text)
     and not exists(select 1 from public.formation_media_access where path=p and user_id=auth.uid()) then raise exception 'Média non autorisé'; end if;
 end loop;
 delete from public.formation_media_access where course_id=p_course_id and (granted_by=auth.uid() or r='admin');
 insert into public.formation_media_access(course_id,path,user_id,granted_by)
 select p_course_id,p,u,auth.uid() from unnest(p_paths) p cross join unnest(p_user_ids) u join public.formation_members m on m.id=u and m.active
 on conflict do nothing;
end $$;
revoke all on function formation_private.sync_media(text,text[],uuid[]) from public,anon;
grant execute on function formation_private.sync_media(text,text[],uuid[]) to authenticated;
create function public.formation_sync_media(p_course_id text,p_paths text[],p_user_ids uuid[]) returns void language sql security invoker set search_path='' as $$select formation_private.sync_media(p_course_id,p_paths,p_user_ids)$$;
revoke all on function public.formation_sync_media(text,text[],uuid[]) from public,anon;
grant execute on function public.formation_sync_media(text,text[],uuid[]) to authenticated;
create policy formation_upload on storage.objects for insert to authenticated with check(bucket_id='formation-media' and (select formation_private.role()) in ('admin','designer') and (storage.foldername(name))[1]=auth.uid()::text);
create policy formation_download on storage.objects for select to authenticated using(bucket_id='formation-media' and (select formation_private.role()) is not null and (owner_id=auth.uid()::text or (select formation_private.role())='admin' or exists(select 1 from public.formation_media_access a where a.path=name and a.user_id=auth.uid())));
;
