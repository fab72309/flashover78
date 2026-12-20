-- Require a live session and TOTP for every business operation. Auth's own
-- enrollment, challenge, password recovery and sign-out endpoints are outside
-- these application schemas; they remain available without business access.
-- JWT AMR identifies the method, not the factor id. On a factor reset all
-- sessions must therefore be revoked, including when another factor remains.
create or replace function private.has_active_session()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select auth.uid()) is not null
    and nullif((select auth.jwt()->>'session_id'), '') is not null
    and exists (
      select 1 from auth.sessions as session
      where session.id::text = (select auth.jwt()->>'session_id')
        and session.user_id = (select auth.uid())
    )
    and (select auth.jwt()->>'aal') = 'aal2'
    and (select auth.jwt()->'amr') @> '[{"method":"totp"}]'::jsonb
    and exists (
      select 1 from auth.mfa_factors as factor
      where factor.user_id = (select auth.uid())
        and factor.factor_type = 'totp'
        and factor.status = 'verified'
    ), false
  );
$$;
revoke all on function private.has_active_session() from public, anon;
grant execute on function private.has_active_session() to authenticated;

-- Minimal pre-enrollment exception: only a boolean about the caller's current
-- session. No profile, factor identifiers, secrets, or business data returned.
create or replace function public.has_verified_totp()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$ select private.has_active_session(); $$;
revoke all on function public.has_verified_totp() from public, anon;
grant execute on function public.has_verified_totp() to authenticated;

-- Restrictive policies are ANDed with the existing permissive policies. This
-- keeps all role and ownership checks intact, and protects tables added by
-- previous migrations even if a permissive policy omitted the session check.
-- Service-role workers bypass RLS as before and retain their own authorisation.
do $$
declare target record;
begin
  for target in
    select n.nspname as schema_name, c.relname as table_name
    from pg_catalog.pg_class c
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    where c.relkind in ('r', 'p') and c.relrowsecurity
      and (n.nspname = 'public' or (n.nspname = 'storage' and c.relname = 'objects'))
  loop
    execute format('drop policy if exists require_totp_session on %I.%I', target.schema_name, target.table_name);
    execute format(
      'create policy require_totp_session on %I.%I as restrictive for all to authenticated using ((select private.has_active_session())) with check ((select private.has_active_session()))',
      target.schema_name, target.table_name
    );
  end loop;
end;
$$;
