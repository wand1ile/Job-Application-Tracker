// Proves the Row Level Security rules in schema.sql work, using a real Postgres engine
// running inside Node (PGlite) with a small stand in for the Supabase auth schema.
// Run with: npm run test:db
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';

const db = new PGlite();
const schemaPath = process.argv[2] ?? new URL("../schema.sql", import.meta.url).pathname;
const schema = readFileSync(schemaPath, "utf8");

// Minimal stand in for the parts of Supabase the script depends on.
await db.exec(`
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  grant usage on schema public to anon, authenticated;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  create publication supabase_realtime;
  insert into auth.users (id, email, raw_user_meta_data) values
    ('11111111-1111-1111-1111-111111111111', 'a@test.com', '{"full_name":"Alice"}'),
    ('22222222-2222-2222-2222-222222222222', 'b@test.com', '{}');
`);

await db.exec(schema);
await db.exec(schema); // must be safe to run twice
console.log('Schema applied twice without errors');

const A = '11111111-1111-1111-1111-111111111111';
const B = '22222222-2222-2222-2222-222222222222';
let pass = 0, fail = 0;
const check = (name, ok, extra = '') => {
  if (ok) pass++
  else fail++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} ${extra}`)
}

async function as(user, fn) {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${user}', false);`);
  try { return await fn(); } finally { await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`); }
}
async function expectError(name, sql) {
  try { await db.exec(sql); check(name, false, '(no error raised)'); }
  catch (e) { check(name, true, `(${e.message.split('\n')[0]})`); }
}

// Profiles from backfill and signup trigger
const profiles = await db.query('select id, full_name from public.profiles order by id');
check('Profiles backfilled for existing users', profiles.rows.length === 2);
await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values ('33333333-3333-3333-3333-333333333333','c@test.com','{"full_name":"${'x'.repeat(300)}"}')`);
const c = await db.query(`select char_length(full_name) as n from public.profiles where id = '33333333-3333-3333-3333-333333333333'`);
check('Sign up trigger creates profile and trims very long names', c.rows[0]?.n === 120);

// Alice creates an application
const created = await as(A, () => db.query(`
  insert into public.applications (company_name, job_title, employment_arrangement, source, country)
  values ('Acme', 'Analyst', 'hybrid', 'linkedin', 'South Africa') returning *`));
const appId = created.rows[0].id;
check('Owner is set automatically from the signed in user', created.rows[0].user_id === A);

await as(A, () => db.exec(`update public.applications set status = 'interviewing' where id = '${appId}'`));
await as(A, () => db.exec(`update public.applications set notes = 'went well' where id = '${appId}'`));
await as(A, () => db.exec(`update public.applications set status = 'offer' where id = '${appId}'`));
const hist = await as(A, () => db.query(`select from_status, to_status from public.application_status_history where application_id = '${appId}' order by changed_at, id`));
check('History records creation plus two status changes only', hist.rows.length === 3, JSON.stringify(hist.rows.map(r => `${r.from_status}>${r.to_status}`)));

// Bob cannot see or change Alice's data
const bobSees = await as(B, () => db.query('select count(*)::int as n from public.applications'));
check('Other user sees zero applications', bobSees.rows[0].n === 0);
const bobHist = await as(B, () => db.query('select count(*)::int as n from public.application_status_history'));
check('Other user sees zero history', bobHist.rows[0].n === 0);
await as(B, () => db.exec(`update public.applications set company_name = 'Hacked' where id = '${appId}'`));
await as(B, () => db.exec(`delete from public.applications where id = '${appId}'`));
const still = await db.query(`select company_name from public.applications where id = '${appId}'`);
check('Other user cannot update or delete', still.rows[0]?.company_name === 'Acme');
const bobProfile = await as(B, () => db.query('select count(*)::int as n from public.profiles'));
check('Other user sees only their own profile', bobProfile.rows[0].n === 1);

// Attacks that must fail
await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${B}', false);`);
await expectError('Cannot insert an application owned by someone else',
  `insert into public.applications (user_id, company_name, job_title, employment_arrangement, source) values ('${A}', 'X', 'Y', 'remote', 'other')`);
await expectError('Cannot write to status history directly',
  `insert into public.application_status_history (application_id, user_id, to_status) values ('${appId}', '${B}', 'offer')`);
await db.exec(`reset role;`);

await as(A, async () => {
  await db.exec(`update public.applications set user_id = '${B}' where id = '${appId}'`);
});
const owner = await db.query(`select user_id from public.applications where id = '${appId}'`);
check('Ownership cannot be transferred by update', owner.rows[0].user_id === A);

await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${A}', false);`);
await expectError('Owner cannot edit history', `update public.application_status_history set to_status = 'rejected'`);
await expectError('Owner cannot delete history directly', `delete from public.application_status_history`);
await expectError('Invalid status rejected by database', `update public.applications set status = 'ghosted' where id = '${appId}'`);
await expectError('Invalid email rejected by database', `update public.applications set contact_email = 'not-an-email' where id = '${appId}'`);
await expectError('Non web link rejected by database', `update public.applications set job_posting_url = 'javascript:alert(1)' where id = '${appId}'`);
await db.exec(`reset role;`);

// Anonymous visitors get nothing
await db.exec(`set role anon;`);
await expectError('Anonymous visitor cannot read applications', `select * from public.applications`);
await db.exec(`reset role;`);

// Deleting an application removes its history with it
await as(A, () => db.exec(`delete from public.applications where id = '${appId}'`));
const orphan = await db.query(`select count(*)::int as n from public.application_status_history where application_id = '${appId}'`);
check('Deleting an application removes its history', orphan.rows[0].n === 0);

const pub = await db.query(`select tablename from pg_publication_tables where pubname = 'supabase_realtime'`);
check('Applications table added to live sync', pub.rows.some(r => r.tablename === 'applications'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
