// Local synthetic PostgreSQL fixture; does not represent a full Supabase stack.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const { PGlite } = await import(pathToFileURL(process.env.PGLITE_MODULE));

test('TOTP gate composes with ownership and applies to all roles and Storage', async t => {
  const db = new PGlite(); t.after(() => db.close());
  const users = ['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222','33333333-3333-4333-8333-333333333333'];
  const sessions = ['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','cccccccc-cccc-4ccc-8ccc-cccccccccccc'];
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create schema private; create schema storage;
    grant usage on schema auth, private, storage to authenticated;
    create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
    create table auth.sessions (id uuid, user_id uuid);
    create table auth.mfa_factors (user_id uuid, factor_type text, status text);
    create table public.items (owner uuid); create table storage.objects (owner uuid);
    alter table public.items enable row level security; alter table storage.objects enable row level security;
    grant select on public.items, storage.objects to authenticated, service_role;
    create policy own on public.items to authenticated using (owner = auth.uid());
    create policy own on storage.objects to authenticated using (owner = auth.uid());
    insert into public.items values ('${users[0]}'), ('${users[1]}');
    insert into storage.objects values ('${users[0]}'), ('${users[1]}');
    insert into auth.sessions values ${users.map((u,i)=>`('${sessions[i]}','${u}')`).join(',')};
    insert into auth.mfa_factors values ${users.map(u=>`('${u}','totp','verified')`).join(',')};
  `);
  await db.exec(await readFile(new URL('../migrations/20261027102337_require_totp_all_accounts.sql', import.meta.url), 'utf8'));
  // Representative SECURITY DEFINER RPC: RLS is bypassed by its owner, so it
  // must check the same gate itself before performing its own ownership check.
  await db.exec(`create function public.synthetic_rpc() returns integer language plpgsql security definer set search_path='' as $$
    begin if not private.has_active_session() then raise exception 'MFA required' using errcode='42501'; end if;
    return (select count(*)::integer from public.items where owner = auth.uid()); end $$;
    revoke all on function public.synthetic_rpc() from public, anon;
    grant execute on function public.synthetic_rpc() to authenticated;`);
  const claims = async (i, aal='aal2', method='totp') => {
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({sub:users[i],session_id:sessions[i],aal,amr:[{method}]})]);
    await db.exec('set role authenticated');
  };
  const allowed = async () => (await db.query('select public.has_verified_totp() as ok')).rows[0].ok;
  for (let i=0;i<3;i++) {
    await claims(i,'aal1','password'); assert.equal(await allowed(),false);
    assert.equal((await db.query('select * from public.items')).rows.length,0);
    assert.equal((await db.query('select * from storage.objects')).rows.length,0);
    await assert.rejects(() => db.query('select public.synthetic_rpc()'), {code:'42501'});
    await claims(i); assert.equal(await allowed(),true);
    assert.equal((await db.query('select * from public.items')).rows.length, i<2 ? 1 : 0);
    assert.equal((await db.query('select * from storage.objects')).rows.length, i<2 ? 1 : 0);
    assert.equal((await db.query('select public.synthetic_rpc() as count')).rows[0].count, i<2 ? 1 : 0);
  }
  await claims(0,'aal2','phone'); assert.equal(await allowed(),false);
  await claims(0); await db.exec(`reset role; update auth.mfa_factors set status='unverified' where user_id='${users[0]}'; set role authenticated`); assert.equal(await allowed(),false);
  await db.exec(`reset role; delete from auth.mfa_factors where user_id='${users[0]}'; set role authenticated`); assert.equal(await allowed(),false);
  await db.exec(`reset role; insert into auth.mfa_factors values ('${users[0]}','totp','verified'); delete from auth.sessions where id='${sessions[0]}'; set role authenticated`); assert.equal(await allowed(),false);
  await db.exec('reset role; set role service_role'); assert.equal((await db.query('select * from public.items')).rows.length,2);
});
