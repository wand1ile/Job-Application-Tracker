-- =============================================================================
-- Job Application Tracker: database schema
-- =============================================================================
-- How to use:
--   1. Open your Supabase project.
--   2. Go to SQL Editor, click "New query".
--   3. Paste this whole file and click "Run".
--
-- The script is safe to run more than once. It creates three tables,
-- the triggers that keep them consistent, and Row Level Security policies
-- so that every user can only ever see and change their own data.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

-- One profile per signed in user. Created automatically on sign up.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (full_name is null or char_length(full_name) <= 120),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is 'Personal details for each signed in user.';

-- One row per job application.
create table if not exists public.applications (
  id                      uuid primary key default gen_random_uuid(),
  user_id                 uuid not null default auth.uid()
                            references auth.users (id) on delete cascade,

  -- Role
  company_name            text not null
                            check (char_length(btrim(company_name)) between 1 and 200),
  job_title               text not null
                            check (char_length(btrim(job_title)) between 1 and 200),
  employment_arrangement  text not null
                            check (employment_arrangement in ('on_site', 'remote', 'hybrid')),
  job_posting_url         text
                            check (job_posting_url is null
                                   or (job_posting_url ~* '^https?://' and char_length(job_posting_url) <= 2048)),

  -- Location (kept flexible here, the app decides what is required)
  city                    text check (city is null or char_length(city) <= 120),
  province_state          text check (province_state is null or char_length(province_state) <= 120),
  country                 text check (country is null or char_length(country) <= 120),

  -- Contact
  contact_name            text check (contact_name is null or char_length(contact_name) <= 120),
  contact_email           text
                            check (contact_email is null
                                   or (contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(contact_email) <= 254)),
  contact_linkedin_url    text
                            check (contact_linkedin_url is null
                                   or (contact_linkedin_url ~* '^https?://' and char_length(contact_linkedin_url) <= 2048)),

  -- Progress
  source                  text not null
                            check (source in ('linkedin', 'company_website', 'referral',
                                              'recruiter', 'indeed', 'glassdoor', 'other')),
  status                  text not null default 'applied'
                            check (status in ('applied', 'interviewing', 'offer', 'rejected', 'withdrawn')),
  date_applied            date not null default current_date,
  interview_at            timestamptz,
  follow_up_date          date,

  -- Extras
  compensation            text check (compensation is null or char_length(compensation) <= 120),
  notes                   text check (notes is null or char_length(notes) <= 5000),

  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

comment on table public.applications is 'Job applications. Each row belongs to exactly one user.';

-- Every status an application has ever had. Rows are written only by a
-- database trigger, never by the app, so history cannot be edited or lost.
create table if not exists public.application_status_history (
  id              uuid primary key default gen_random_uuid(),
  application_id  uuid not null references public.applications (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  from_status     text check (from_status is null
                              or from_status in ('applied', 'interviewing', 'offer', 'rejected', 'withdrawn')),
  to_status       text not null
                    check (to_status in ('applied', 'interviewing', 'offer', 'rejected', 'withdrawn')),
  changed_at      timestamptz not null default now()
);

comment on table public.application_status_history is 'Append only log of status changes, written by trigger.';


-- -----------------------------------------------------------------------------
-- 2. Indexes (fast lookups for the queries the app actually runs)
-- -----------------------------------------------------------------------------

create index if not exists applications_user_date_applied_idx
  on public.applications (user_id, date_applied desc);

create index if not exists applications_user_updated_at_idx
  on public.applications (user_id, updated_at desc);

create index if not exists status_history_application_idx
  on public.application_status_history (application_id, changed_at);

create index if not exists status_history_user_idx
  on public.application_status_history (user_id, changed_at desc);


-- -----------------------------------------------------------------------------
-- 3. Trigger functions
-- -----------------------------------------------------------------------------

-- Keeps updated_at current and stops anyone changing ownership or creation time.
create or replace function public.protect_and_touch_row()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.created_at := old.created_at;
  if tg_table_name = 'applications' then
    new.user_id := old.user_id;
  elsif tg_table_name = 'profiles' then
    new.id := old.id;
  end if;
  return new;
end;
$$;

-- Writes a history row when an application is created or its status changes.
-- Runs with owner rights so the history table can stay read only for users.
create or replace function public.record_application_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.application_status_history (application_id, user_id, from_status, to_status)
    values (new.id, new.user_id, null, new.status);
  elsif new.status is distinct from old.status then
    insert into public.application_status_history (application_id, user_id, from_status, to_status)
    values (new.id, new.user_id, old.status, new.status);
  end if;
  return new;
end;
$$;

-- Creates a profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), 120))
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Trigger functions are never called directly by the app.
revoke all on function public.protect_and_touch_row() from public, anon, authenticated;
revoke all on function public.record_application_status() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;


-- -----------------------------------------------------------------------------
-- 4. Triggers
-- -----------------------------------------------------------------------------

drop trigger if exists profiles_protect_and_touch on public.profiles;
create trigger profiles_protect_and_touch
  before update on public.profiles
  for each row execute function public.protect_and_touch_row();

drop trigger if exists applications_protect_and_touch on public.applications;
create trigger applications_protect_and_touch
  before update on public.applications
  for each row execute function public.protect_and_touch_row();

drop trigger if exists applications_record_status on public.applications;
create trigger applications_record_status
  after insert or update of status on public.applications
  for each row execute function public.record_application_status();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Give anyone who signed up before this script ran a profile too.
insert into public.profiles (id, full_name)
select id, left(nullif(btrim(raw_user_meta_data ->> 'full_name'), ''), 120)
from auth.users
on conflict (id) do nothing;


-- -----------------------------------------------------------------------------
-- 5. Row Level Security: users only ever reach their own rows
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.applications enable row level security;
alter table public.application_status_history enable row level security;

-- Profiles
drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can create their own profile" on public.profiles;
create policy "Users can create their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Applications
drop policy if exists "Users can view their own applications" on public.applications;
create policy "Users can view their own applications"
  on public.applications for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own applications" on public.applications;
create policy "Users can create their own applications"
  on public.applications for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own applications" on public.applications;
create policy "Users can update their own applications"
  on public.applications for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own applications" on public.applications;
create policy "Users can delete their own applications"
  on public.applications for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Status history: read only. There are deliberately no insert, update or
-- delete policies, so only the trigger above can write to this table.
drop policy if exists "Users can view their own status history" on public.application_status_history;
create policy "Users can view their own status history"
  on public.application_status_history for select to authenticated
  using ((select auth.uid()) = user_id);


-- -----------------------------------------------------------------------------
-- 6. Table permissions (a second lock behind the policies above)
-- -----------------------------------------------------------------------------

revoke all on public.profiles from anon, authenticated;
revoke all on public.applications from anon, authenticated;
revoke all on public.application_status_history from anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.applications to authenticated;
grant select on public.application_status_history to authenticated;


-- -----------------------------------------------------------------------------
-- 7. Live sync between devices
-- -----------------------------------------------------------------------------
-- Lets an open laptop update instantly when you change something on your
-- phone. Realtime still respects the Row Level Security policies above.

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'applications'
     )
  then
    alter publication supabase_realtime add table public.applications;
  end if;
end;
$$;
