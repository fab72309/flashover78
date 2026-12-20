create table public.formation_media_courses(course_id text primary key,owner_id uuid not null references auth.users(id));
alter table public.formation_media_courses enable row level security;
create table public.formation_media_editors(course_id text not null references public.formation_media_courses(course_id),user_id uuid not null references auth.users(id),primary key(course_id,user_id));
alter table public.formation_media_editors enable row level security;
revoke all on public.formation_media_courses,public.formation_media_editors from anon,authenticated;
create function formation_private.register_course(p_course_id text,p_owner_id uuid,p_editor_ids uuid[]) returns void language plpgsql security definer set search_path='' as $$
declare r text:=formation_private.role(); owner uuid;
begin
 if r is null or r not in ('admin','designer') or length(p_course_id)>80 then raise exception 'Accès refusé'; end if;
 select owner_id into owner from public.formation_media_courses where course_id=p_course_id;
 if r='admin' then
  insert into public.formation_media_courses values(p_course_id,p_owner_id) on conflict(course_id) do update set owner_id=excluded.owner_id;
  delete from public.formation_media_editors where course_id=p_course_id;
  insert into public.formation_media_editors select p_course_id,u from unnest(p_editor_ids) u join public.formation_members m on m.id=u where m.active and m.role in ('admin','designer') on conflict do nothing;
 elsif owner is null then
  if p_owner_id<>auth.uid() or cardinality(p_editor_ids)>0 then raise exception 'Propriétaire invalide'; end if;
  insert into public.formation_media_courses values(p_course_id,auth.uid());
 elsif owner<>auth.uid() and not exists(select 1 from public.formation_media_editors where course_id=p_course_id and user_id=auth.uid()) then
  raise exception 'Cours non attribué';
 end if;
end $$;
revoke all on function formation_private.register_course(text,uuid,uuid[]) from public,anon;
grant execute on function formation_private.register_course(text,uuid,uuid[]) to authenticated;
create function public.formation_register_course(p_course_id text,p_owner_id uuid,p_editor_ids uuid[]) returns void language sql security invoker set search_path='' as $$select formation_private.register_course(p_course_id,p_owner_id,p_editor_ids)$$;
revoke all on function public.formation_register_course(text,uuid,uuid[]) from public,anon;
grant execute on function public.formation_register_course(text,uuid,uuid[]) to authenticated;
create or replace function formation_private.sync_media(p_course_id text,p_paths text[],p_user_ids uuid[]) returns void language plpgsql security definer set search_path='' as $$
declare r text:=formation_private.role(); p text; base_id text:=regexp_replace(p_course_id,':draft$','');
begin
 if r is null or r not in ('admin','designer') then raise exception 'Accès refusé'; end if;
 if length(p_course_id)>86 or cardinality(p_paths)>2000 or cardinality(p_user_ids)>2000 then raise exception 'Limite dépassée'; end if;
 if r<>'admin' and not exists(select 1 from public.formation_media_courses where course_id=base_id and owner_id=auth.uid()) and not exists(select 1 from public.formation_media_editors where course_id=base_id and user_id=auth.uid()) then raise exception 'Cours non attribué'; end if;
 foreach p in array p_paths loop
  if r<>'admin' and not exists(select 1 from storage.objects where bucket_id='formation-media' and name=p and owner_id=auth.uid()::text)
     and not exists(select 1 from public.formation_media_access where path=p and user_id=auth.uid()) then raise exception 'Média non autorisé'; end if;
 end loop;
 delete from public.formation_media_access where course_id=p_course_id;
 insert into public.formation_media_access(course_id,path,user_id,granted_by)
 select p_course_id,p,u,auth.uid() from unnest(p_paths) p cross join unnest(p_user_ids) u join public.formation_members m on m.id=u and m.active on conflict do nothing;
end $$;
;
