create or replace function formation_private.sync_media(p_course_id text,p_paths text[],p_user_ids uuid[]) returns void language plpgsql security definer set search_path='' as $$
declare r text:=formation_private.role(); media_path text; base_id text:=regexp_replace(p_course_id,':draft$','');
begin
 if r is null or r not in ('admin','designer') then raise exception 'Accès refusé'; end if;
 if length(p_course_id)>86 or cardinality(p_paths)>2000 or cardinality(p_user_ids)>2000 then raise exception 'Limite dépassée'; end if;
 if r<>'admin' and not exists(select 1 from public.formation_media_courses where course_id=base_id and owner_id=auth.uid()) and not exists(select 1 from public.formation_media_editors where course_id=base_id and user_id=auth.uid()) then raise exception 'Cours non attribué'; end if;
 foreach media_path in array p_paths loop
  if r<>'admin' and not exists(select 1 from storage.objects where bucket_id='formation-media' and name=media_path and owner_id=auth.uid()::text)
     and not exists(select 1 from public.formation_media_access where path=media_path and user_id=auth.uid()) then raise exception 'Média non autorisé'; end if;
 end loop;
 delete from public.formation_media_access where course_id=p_course_id;
 insert into public.formation_media_access(course_id,path,user_id,granted_by)
 select p_course_id,paths.item_path,targets.target_id,auth.uid() from unnest(p_paths) as paths(item_path) cross join unnest(p_user_ids) as targets(target_id) join public.formation_members m on m.id=targets.target_id and m.active on conflict do nothing;
end $$;
;
