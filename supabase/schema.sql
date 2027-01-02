-- =====================================================================================
-- Mathematics Dashboard (Avanti Fellows) · Supabase database
-- Login and plans, the Avanti ID allow-list, payments, tests, attempts and results.
--
-- HOW TO RUN: Supabase dashboard → SQL Editor → New query → paste this whole file → Run.
-- It is safe to run again later (it only adds what is missing and replaces functions).
-- =====================================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- -------------------------------------------------------------------------------------
-- Help & Support contact shown on the website (Edit profile menu → Help & Support, and the login page)
-- -------------------------------------------------------------------------------------
create table if not exists public.app_settings (key text primary key, value text);
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
insert into public.app_settings (key, value) values ('support_email', 'ankitkamboj@avantifellows.org'), ('support_phone', '')
  on conflict (key) do nothing;
do $$
declare
  my_mobile text := '';   -- ✏️ TYPE YOUR MOBILE NUMBER BETWEEN THE QUOTES, e.g. '+91 98765 43210' (leave empty to keep the saved one)
begin
  if trim(my_mobile) <> '' then update public.app_settings set value = trim(my_mobile) where key = 'support_phone'; end if;
end $$;

-- -------------------------------------------------------------------------------------
-- 0. Remove the old design
--    * tests and test_results (old Tests / Results) are dropped.
--    * teacher_login() and student_login() (old Teacher Login / AF-ID login) are dropped.
--    * teachers, students and saved_worksheets are MOVED to a private "legacy" schema,
--      not deleted, so nothing you typed in is lost. The website cannot read them.
--      When you are sure you do not need them: drop schema legacy cascade;
-- -------------------------------------------------------------------------------------
create schema if not exists legacy;
revoke all on schema legacy from public, anon, authenticated;

do $$
declare r record;
begin
  -- old test tables (only the old shape: the new tests table has a "code" column)
  if to_regclass('public.test_results') is not null then execute 'drop table public.test_results cascade'; end if;
  if to_regclass('public.tests') is not null
     and not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'tests' and column_name = 'code') then
    execute 'drop table public.tests cascade';
  end if;
  -- old login tables and worksheets: keep the data, hide it from the website
  if to_regclass('public.teachers') is not null and to_regclass('legacy.teachers') is null then execute 'alter table public.teachers set schema legacy'; end if;
  if to_regclass('public.students') is not null and to_regclass('legacy.students') is null then execute 'alter table public.students set schema legacy'; end if;
  if to_regclass('public.saved_worksheets') is not null and to_regclass('legacy.saved_worksheets') is null then execute 'alter table public.saved_worksheets set schema legacy'; end if;
  -- old login functions, every version of them
  for r in select p.oid::regprocedure as f from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('teacher_login', 'student_login') loop
    execute 'drop function ' || r.f || ' cascade';
  end loop;
end $$;

-- -------------------------------------------------------------------------------------
-- 1. Profiles: one row per signed-in user. Plan and role are changed only by the
--    functions and triggers below, never by the browser.
-- -------------------------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text,
  role          text not null default 'learner',   -- since v1301 one kind of account for everybody
  plan          text not null default 'free' check (plan in ('free', 'premium', 'staff')),
  premium_until timestamptz,
  is_staff      boolean not null default false,
  full_name     text check (char_length(full_name) <= 120),
  school        text check (char_length(school) <= 160),
  class         text check (char_length(class) <= 20),
  stream        text check (char_length(stream) <= 40),
  category      text check (char_length(category) <= 30),
  gender        text check (char_length(gender) <= 30),
  avanti_id     text unique,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Added after the first release (safe to run again)
alter table public.profiles add column if not exists category text check (char_length(category) <= 30);
alter table public.profiles add column if not exists gender text check (char_length(gender) <= 30);
alter table public.profiles add column if not exists batch text check (char_length(batch) <= 60);
alter table public.profiles add column if not exists is_avanti boolean not null default false;  -- on the Avanti list: Premium included
-- Old columns of the time with schools (kept, not used since v1301)
alter table public.profiles add column if not exists school_approved boolean not null default false;
alter table public.profiles add column if not exists school_approved_at timestamptz;
alter table public.profiles add column if not exists school_approved_by text;
alter table public.profiles add column if not exists school_note text;
alter table public.profiles add column if not exists school_request text;      -- school the user asked to move to (admin approves)
alter table public.profiles add column if not exists school_request_at timestamptz;

alter table public.profiles add column if not exists session text check (char_length(session) <= 20);
-- v1100. Students/Teachers list: "Date of Premium purchase" (start of the current Premium: set by the trigger profiles_premium_since
-- whenever an account becomes Premium, by payment (grant_premium), by the admin (admin_set_plan)
-- or the Avanti list) and an optional date of birth for Google students (ID students' date of birth is on student_allowlist).
-- "Date of Registration" is created_at (returned as registered_at).
alter table public.profiles add column if not exists premium_since timestamptz;
alter table public.profiles add column if not exists dob date;

-- The admin. Only verified @avantifellows.org Google accounts listed here count as admins.
-- v1301 (owner's order, 1 Jan 2027): ONE kind of account, "learner". No teacher / student roles, no schools, no approvals.
--   occupation / institute  what the person is doing and their school or college: plain information, it changes no right
--   profile_done            the form after the sign-up was shown (every field may be left blank)
--   trial_until             one week of Premium, once per account; it ends by itself and is never charged
--   role_before, school...  the old values: kept, hidden and not used any more, until the owner says they may be deleted
alter table public.profiles add column if not exists role_before text;
alter table public.profiles add column if not exists occupation text;
alter table public.profiles drop constraint if exists profiles_occupation_check;
alter table public.profiles add constraint profiles_occupation_check check (occupation in ('Student', 'Teacher', 'Working', 'Other'));
alter table public.profiles add column if not exists institute text check (char_length(institute) <= 160);
alter table public.profiles add column if not exists profile_done boolean not null default false;
alter table public.profiles add column if not exists trial_until timestamptz;
alter table public.profiles add column if not exists last_seen timestamptz;
alter table public.profiles add column if not exists care_used integer not null default 0;   -- free questions used in "I am with you"

create table if not exists public.app_admins (email text primary key);
insert into public.app_admins (email) values ('ankitkamboj@avantifellows.org') on conflict do nothing;
alter table public.app_admins enable row level security;
revoke all on public.app_admins from anon, authenticated;


-- The plan that applies right now: Staff (@avantifellows.org accounts), Premium (Avanti students, a paid or given year, the free week), otherwise Free.
-- Years of Premium the admin gives a new student: 2 for Class 11, 1 for Class 12 and Dropper.
create or replace function public.premium_years(p_class text) returns integer
language plpgsql immutable as $$ begin return case when public.norm_class(p_class) = '11' then 2 else 1 end; end $$;

create or replace function public.plan_of(p public.profiles) returns text
language sql stable set search_path = public as $$
  select case when p.is_staff then 'staff'
              when p.is_avanti then 'premium'
              when p.premium_until is not null and p.premium_until > now() then 'premium'
              when p.trial_until is not null and p.trial_until > now() then 'premium'   -- the free week
              else 'free' end
$$;

-- The change to one learner account: runs once. Nothing is deleted; Premium already given or paid stays until its end date.
drop trigger if exists profiles_email_events on public.profiles;
alter table public.profiles drop constraint if exists profiles_role_check;
do $$
begin
  if not exists (select 1 from public.app_settings where key = 'learners_v1300') then
    update public.profiles p set role_before = p.role,
      occupation = coalesce(p.occupation, case p.role when 'teacher' then 'Teacher' when 'student' then 'Student' end),
      institute = coalesce(p.institute, case when lower(regexp_replace(coalesce(p.school, ''), '[^A-Za-z]', '', 'g')) not in ('', 'notinschool', 'notworking', 'noschool') then p.school end),
      profile_done = p.role is not null,
      trial_until = case when public.plan_of(p) = 'free' then now() + interval '7 days' end;   -- accounts that are Free today get the free week once
    update public.profiles set role = 'learner';
    insert into public.app_settings (key, value) values ('learners_v1300', now()::text);
  end if;
end $$;
alter table public.profiles alter column role set default 'learner';
alter table public.profiles alter column role set not null;
alter table public.profiles add constraint profiles_role_check check (role = 'learner');

-- Records when an account becomes Premium (paid, given by the admin, invite or Avanti list). Avanti staff are not counted.
-- Only the change from not-Premium to Premium sets it: an extension of a running Premium keeps the old date, and a value set
-- directly (the back-fill below the payments table) is kept.
create or replace function public.profiles_premium_since() returns trigger
language plpgsql as $$
declare v_new boolean; v_old boolean := false;
begin
  v_new := not coalesce(new.is_staff, false) and (coalesce(new.is_avanti, false) or (new.premium_until is not null and new.premium_until > now()));
  if tg_op = 'UPDATE' then
    v_old := not coalesce(old.is_staff, false) and (coalesce(old.is_avanti, false) or (old.premium_until is not null and old.premium_until > now()));
    if new.premium_since is distinct from old.premium_since then return new; end if;
  end if;
  if v_new and not v_old and (tg_op = 'UPDATE' or new.premium_since is null) then
    new.premium_since := now();
  end if;
  return new;
end $$;
drop trigger if exists profiles_premium_since on public.profiles;
create trigger profiles_premium_since before insert or update of is_staff, is_avanti, premium_until, plan on public.profiles
  for each row execute function public.profiles_premium_since();

create or replace function public.my_plan() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select public.plan_of(p) from public.profiles p where p.id = auth.uid()), 'free')
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select p.is_staff from public.profiles p where p.id = auth.uid()), false)
$$;

-- The admin (a verified @avantifellows.org account listed in app_admins) sees every learner, test, report and payment.
-- The other Avanti staff accounts are learners with free Premium and Word / PowerPoint downloads: they see nobody else.
create or replace function public.admin_of(p public.profiles) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(p.is_staff, false) and exists (select 1 from public.app_admins a where lower(a.email) = lower(coalesce(p.email, '')))
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select public.admin_of(p) from public.profiles p where p.id = auth.uid()), false)
$$;

-- Classes: 11, 12, Dropper. Streams: JEE, NEET, KCET (PCM), KCET (PCB). Common spellings are understood (11th, XII, PCM, ...).
create or replace function public.norm_class(p text) returns text
language sql immutable as $$
  select case
    when p is null or trim(p) = '' then null
    when lower(regexp_replace(p, '[^A-Za-z0-9]', '', 'g')) in ('11', '11th', 'xi', 'class11', 'class11th', 'classxi', 'eleven', 'eleventh') then '11'
    when lower(regexp_replace(p, '[^A-Za-z0-9]', '', 'g')) in ('12', '12th', 'xii', 'class12', 'class12th', 'classxii', 'twelve', 'twelfth') then '12'
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('dropper', 'drop', 'droppers', 'repeater', 'repeaters') then 'Dropper'
    else trim(p) end
$$;
-- What a learner can choose under "Class" (owner's order, 2 Jan 2027). The form takes its list from here (my_profile), so a new option is added only in this line.
create or replace function public.class_list() returns text[]
language sql immutable as $$ select array['11', '12', 'Dropper', 'BTech', 'BSc', 'BA', 'MSc', 'MA', 'Not in class'] $$;
create or replace function public.norm_stream(p text) returns text
language sql immutable as $$
  select case
    when p is null or trim(p) = '' then null
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('jee', 'pcm', 'pcmb', 'jeemain', 'jeemains', 'jeeadvanced', 'engineering', 'iit', 'iitjee') then 'JEE'
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('neet', 'pcb', 'medical', 'neetug') then 'NEET'
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('kcetpcm', 'kcet', 'cetpcm', 'kcetengineering') then 'KCET (PCM)'
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('kcetpcb', 'cetpcb', 'kcetmedical') then 'KCET (PCB)'
    else trim(p) end
$$;
-- Category (General, Gen-EWS, OBC-NCL, SC, ST) and gender (Male, Female, Other): understands short forms (GEN, UR, EWS, OBC, F, M ...).
create or replace function public.norm_category(p text) returns text
language sql immutable as $$
  select case
    when p is null or trim(p) = '' then null
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('general', 'gen', 'gn', 'ur', 'open', 'oc', 'unreserved') then 'General'
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('ews', 'genews', 'generalews', 'gnews', 'urews', 'economicallyweakersection') then 'Gen-EWS'
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('obc', 'obcncl', 'obcnoncreamylayer', 'bc', 'obcn') then 'OBC-NCL'
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('sc', 'scheduledcaste') then 'SC'
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('st', 'scheduledtribe') then 'ST'
    else trim(p) end
$$;
create or replace function public.norm_gender(p text) returns text
language sql immutable as $$
  select case
    when p is null or trim(p) = '' then null
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('female', 'f', 'girl', 'woman') then 'Female'
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('male', 'm', 'boy', 'man') then 'Male'
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('other', 'o', 'transgender', 'thirdgender') then 'Other'
    when lower(regexp_replace(p, '[^A-Za-z]', '', 'g')) in ('prefernottosay', 'notsay', 'na', 'notspecified') then 'Other'
    else trim(p) end
$$;

-- Academic session from the class, for the year starting in April: Class 11 → 2026-28, Class 12 and Dropper → 2026-27.
create or replace function public.session_for(p_class text, p_at timestamptz default now()) returns text
language sql stable as $$
  select case
    when p_class = '11' then y::text || '-' || lpad(((y + 2) % 100)::text, 2, '0')
    when p_class in ('12', 'Dropper') then y::text || '-' || lpad(((y + 1) % 100)::text, 2, '0')
    end
  from (select extract(year from (p_at - interval '3 months'))::int as y) z
$$;



-- Premium, the free week, Avanti students, Avanti staff and the admin.
create or replace function public.has_premium() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select public.plan_of(p) in ('premium', 'staff') from public.profiles p where p.id = auth.uid()), false)
$$;

-- True while the signed-in person is writing a test (the question bank is closed to them until they submit).
create or replace function public.in_test() returns boolean
language plpgsql stable security definer set search_path = public as $$
begin
  -- writing a test right now: any unfinished attempt that can still go on (the clock waits while the student is offline, up to
  -- twice the test time after the start). Also while the test is paused, so the bank cannot be used to look up its questions.
  return exists (select 1 from public.attempts a join public.tests t on t.id = a.test_id
                  where a.user_id = auth.uid() and a.status = 'in_progress'
                    and now() <= a.started_at + make_interval(mins => 2 * (t.duration_min + t.reading_min)) + interval '2 minutes');
end $$;

-- Submits tests whose time is over, with the answers saved so far. The clock counts only the time the test page is open (it waits
-- while the student is offline); a test that is not finished within twice its time after the start is submitted automatically.
-- p_user = one person (called when they open a test or their results); null = everyone (the scheduled job, every 5 minutes).
create or replace function public.sweep_attempts(p_user uuid default null) returns integer
language plpgsql security definer set search_path = public as $$
declare a record; n integer := 0;
begin
  -- a test whose own clock (the active time) has run out, or that was not finished within twice its time after the start
  for a in select x.id, x.last_beat, x.elapsed_sec, t.duration_min from public.attempts x join public.tests t on t.id = x.test_id
            where x.status = 'in_progress' and (p_user is null or x.user_id = p_user)
              and (x.elapsed_sec > (t.duration_min + t.reading_min) * 60 + 120
                   or now() > x.started_at + make_interval(mins => 2 * (t.duration_min + t.reading_min)) + interval '2 minutes') loop
    update public.attempts set submitted_at = coalesce(submitted_at, now()) where id = a.id;
    perform public.grade_attempt(a.id); n := n + 1;
  end loop;
  return n;
end $$;
do $$
begin
  begin create extension if not exists pg_cron; exception when others then null; end;
  if to_regnamespace('cron') is not null then
    begin perform cron.unschedule('avanti-auto-submit'); exception when others then null; end;
    begin perform cron.schedule('avanti-auto-submit', '*/5 * * * *', 'select public.sweep_attempts()'); exception when others then null; end;
  end if;
end $$;

-- Yearly price of Premium in paise: Rs. 365, the same for everybody (the razorpay Edge Function uses the same number).
drop function if exists public.price_paise(text);
create or replace function public.price_paise() returns integer
language sql immutable as $$ select 36500 $$;

-- -------------------------------------------------------------------------------------
-- 2. Student list (student_allowlist): students added by the admin (Avanti list) or by a school teacher.
--    ONLY students marked as Avanti students (source = 'avanti', the "Avanti student" tick) may sign in with
--    Student ID + date of birth. Everyone else signs in with Google: a teacher-added student is linked to their
--    Google account by the email the teacher typed (column email).
--    The date of birth is a readable date (column dob). For Avanti students it is the sign-in secret, so only the admin
--    can see it. It is checked only inside avanti_verify(), which only the server (Edge Function) can call, and the
--    table itself is closed to everyone but the server (row level security, no grants).
-- -------------------------------------------------------------------------------------
create table if not exists public.student_allowlist (
  avanti_id       text primary key,
  dob_hash        text,   -- old hashed date of birth: only rows that never signed in since still have it (checked once, then replaced)
  full_name       text,
  school          text,
  class           text,
  stream          text,
  category        text,
  gender          text,
  failed_attempts integer not null default 0,
  locked_until    timestamptz,
  created_at      timestamptz not null default now()
);

-- Paste or import your Avanti list here (Table Editor → student_allowlist_import → Insert → Import data from CSV),
-- then run:  select public.allowlist_load_import();   It adds every row as an Avanti student and empties this table.
create table if not exists public.student_allowlist_import (
  avanti_id text, dob text, full_name text, school text, class text, stream text, category text, gender text
);
alter table public.student_allowlist add column if not exists category text;
alter table public.student_allowlist add column if not exists gender text;
alter table public.student_allowlist_import add column if not exists category text;
alter table public.student_allowlist_import add column if not exists gender text;
alter table public.student_allowlist_import add column if not exists batch text;
-- 'avanti' = from the Avanti list (Premium included); 'teacher' = added by a school teacher (Free unless they pay)
alter table public.student_allowlist add column if not exists source text not null default 'avanti' check (source in ('avanti', 'teacher'));
alter table public.student_allowlist add column if not exists added_by uuid references public.profiles(id) on delete set null;
alter table public.student_allowlist add column if not exists batch text;
alter table public.student_allowlist add column if not exists updated_at timestamptz not null default now();
alter table public.student_allowlist add column if not exists session text;
-- Readable date of birth (the owner wants to retrieve it). Sign-in compares it directly. Older rows keep only dob_hash
-- until the student signs in once.
alter table public.student_allowlist add column if not exists dob date;
alter table public.student_allowlist alter column dob_hash drop not null;
-- Google email of a student who is not an Avanti student: when that Google account signs in it is linked to this row.
alter table public.student_allowlist add column if not exists email text check (email is null or email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$');
create unique index if not exists student_allowlist_email on public.student_allowlist (lower(email)) where email is not null;
create index if not exists student_allowlist_school on public.student_allowlist (lower(school));
create index if not exists profiles_school on public.profiles (lower(school));
-- Premium given by the admin when a student is added: until this date (2 years for Class 11, 1 year for Class 12 / Dropper).
-- It is copied to the student's account (profiles.premium_until) whenever the account follows the list.
alter table public.student_allowlist add column if not exists premium_until timestamptz;
update public.student_allowlist set dob_hash = null where dob is not null and dob_hash is not null;
alter table public.student_allowlist_import add column if not exists session text;

create table if not exists public.login_attempts (
  id        bigserial primary key,
  ip        text,
  avanti_id text,
  ok        boolean not null,
  at        timestamptz not null default now()
);
create index if not exists login_attempts_ip_at on public.login_attempts (ip, at);
create index if not exists login_attempts_id_at on public.login_attempts (avanti_id, at);
create index if not exists login_attempts_at on public.login_attempts (at);

-- Avanti ID sign-ins waiting for their account to be created (filled by avanti_verify, read by the sign-up trigger)
create table if not exists public.pending_avanti (
  email      text primary key,
  avanti_id  text not null,
  created_at timestamptz not null default now()
);

-- Accepts 2008-05-14, 14-05-2008, 14/05/2008 or 14.05.2008. Returns null when it is not a real date.
create or replace function public.norm_dob(p text) returns date
language plpgsql immutable set search_path = public as $$
declare s text := trim(coalesce(p, ''));
begin
  if s ~ '^\d{4}-\d{1,2}-\d{1,2}$' then return to_date(s, 'YYYY-MM-DD'); end if;
  if s ~ '^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}$' then return to_date(regexp_replace(s, '[/.]', '-', 'g'), 'DD-MM-YYYY'); end if;
  return null;
exception when others then return null;
end $$;

create or replace function public.norm_avanti_id(p text) returns text
language sql immutable set search_path = public as $$
  select nullif(regexp_replace(upper(regexp_replace(coalesce(p, ''), '\s+', '', 'g')), '^ST(\d{10,})$', 'St\1'), '')
$$;

-- Student ID for a student who is not an Avanti student, made by the site: St + DDMMYY + HHSS (India time), e.g. St1611260845.
-- If that ID is taken (several students added in the same second), 01, 02, ... is added at the end.
create or replace function public.new_student_id() returns text
language plpgsql volatile security definer set search_path = public as $$
declare base text := 'St' || to_char(clock_timestamp() at time zone 'Asia/Kolkata', 'DDMMYYHH24SS'); v text := base; n integer := 0;
begin
  while exists (select 1 from public.student_allowlist where lower(regexp_replace(avanti_id, '[^A-Za-z0-9]', '', 'g')) = lower(v)) loop
    n := n + 1; v := base || lpad(n::text, 2, '0');
  end loop;
  return v;
end $$;

-- An Avanti ID account takes the details of its row in the list where the learner has not typed an own value.
create or replace function public.sync_student_profile(p_id text default null) returns void
language sql security definer set search_path = public as $$
  update public.profiles p set full_name = coalesce(p.full_name, al.full_name), institute = coalesce(p.institute, al.school),
         class = coalesce(p.class, al.class), stream = coalesce(p.stream, al.stream), category = coalesce(p.category, al.category),
         gender = coalesce(p.gender, al.gender), batch = coalesce(al.batch, p.batch), session = coalesce(al.session, p.session),
         is_avanti = (al.source = 'avanti'), premium_until = greatest(p.premium_until, al.premium_until), updated_at = now()
    from public.student_allowlist al
   where p.avanti_id = al.avanti_id and (p_id is null or al.avanti_id = p_id);
$$;

-- Links a Google account to a student-list row (the row's email). It never takes an account away from anyone: if the row
-- is already linked, nothing happens, except for an old Student-ID sign-in (no email) of a teacher-added row, whose tests
-- and Premium move to the Google account (those students now sign in with Google).
create or replace function public.link_student_account(p_user uuid, p_id text) returns void
language plpgsql security definer set search_path = public as $$
declare old public.profiles; a public.student_allowlist;
begin
  select * into a from public.student_allowlist where avanti_id = p_id;
  if a.avanti_id is null then return; end if;
  select * into old from public.profiles where avanti_id = p_id and id <> p_user;
  if old.id is not null and (a.source <> 'teacher' or old.email is not null) then return; end if;
  if old.id is not null then
    update public.attempts a set user_id = p_user where a.user_id = old.id
       and not exists (select 1 from public.attempts b where b.user_id = p_user and b.test_id = a.test_id);
    update public.profiles set avanti_id = null, is_avanti = false, updated_at = now() where id = old.id;
    update public.profiles set premium_until = greatest(premium_until, old.premium_until) where id = p_user;
  end if;
  update public.profiles set avanti_id = p_id, updated_at = now() where id = p_user;
  perform public.sync_student_profile(p_id);
end $$;

drop function if exists public.allowlist_add(text, text, text, text, text, text);
drop function if exists public.allowlist_add(text, text, text, text, text, text, text, text);
create or replace function public.allowlist_add(p_avanti_id text, p_dob text, p_full_name text default null,
  p_school text default null, p_class text default null, p_stream text default null,
  p_category text default null, p_gender text default null, p_batch text default null) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare v_id text := public.norm_avanti_id(p_avanti_id); v_dob date := public.norm_dob(p_dob);
begin
  if v_id is null then raise exception 'Avanti ID is empty'; end if;
  if v_dob is null then raise exception 'Date of birth "%" for % is not a date. Use YYYY-MM-DD or DD-MM-YYYY.', p_dob, v_id; end if;
  if exists (select 1 from public.student_allowlist x where x.avanti_id <> v_id
               and lower(regexp_replace(x.avanti_id, '[^A-Za-z0-9]', '', 'g')) = lower(regexp_replace(v_id, '[^A-Za-z0-9]', '', 'g'))) then
    raise exception 'Avanti ID % is too similar to an existing ID (they differ only in . _ / -)', v_id;
  end if;
  -- An ID a teacher added earlier becomes this Avanti student's ID: whoever was linked to it through the teacher's row
  -- (a Google account by email) is unlinked, so a teacher can never take over a real Avanti student's account.
  if exists (select 1 from public.student_allowlist where avanti_id = v_id and source = 'teacher') then
    update public.profiles set avanti_id = null, is_avanti = false, updated_at = now() where avanti_id = v_id;
    update public.student_allowlist set email = null where avanti_id = v_id;
  end if;
  insert into public.student_allowlist (avanti_id, dob, full_name, school, class, stream, category, gender, batch, source, session)
  values (v_id, v_dob,
          nullif(trim(p_full_name), ''), nullif(trim(p_school), ''), public.norm_class(p_class), public.norm_stream(p_stream),
          nullif(trim(p_category), ''), nullif(trim(p_gender), ''), nullif(trim(p_batch), ''), 'avanti', public.session_for(public.norm_class(p_class)))
  on conflict (avanti_id) do update set dob = excluded.dob, dob_hash = null, full_name = excluded.full_name, school = excluded.school,
    class = excluded.class, stream = excluded.stream, category = excluded.category, gender = excluded.gender,
    session = coalesce(student_allowlist.session, excluded.session),
    batch = coalesce(excluded.batch, student_allowlist.batch), source = 'avanti', updated_at = now(),
    failed_attempts = 0, locked_until = null;
  delete from public.login_attempts where avanti_id = v_id and not ok;
  perform public.sync_student_profile(v_id);
end $$;

-- Loads every row of student_allowlist_import. A row with a problem is skipped and listed; the others are still loaded.
drop function if exists public.allowlist_load_import();
create or replace function public.allowlist_load_import() returns json
language plpgsql security definer set search_path = public as $$
declare r record; n integer := 0; bad jsonb := '[]'::jsonb;
begin
  for r in select * from public.student_allowlist_import loop
    begin
      perform public.allowlist_add(r.avanti_id, r.dob, r.full_name, r.school, r.class, r.stream, r.category, r.gender, r.batch);
      n := n + 1;
    exception when others then
      bad := bad || jsonb_build_array(jsonb_build_object('avanti_id', r.avanti_id, 'error', sqlerrm));
    end;
  end loop;
  delete from public.student_allowlist_import;
  return json_build_object('loaded', n, 'skipped', jsonb_array_length(bad), 'problems', bad);
end $$;

-- Called ONLY by the avanti-login Edge Function (service role). Never returns the stored date of birth.
-- Only Avanti students (source = 'avanti') can sign in this way; every other ID gets the same "do not match" answer.
-- Limits (counted for every ID typed, known or not, so the answers never reveal which IDs exist):
--   5 wrong tries for one ID in 15 minutes, or 10 in 24 hours, block that ID for a while;
--   10 wrong tries from one network in 15 minutes block that network.
-- The admin clears the block (admin_unlock_avanti) or by saving the ID again.
create or replace function public.avanti_verify(p_avanti_id text, p_dob text, p_ip text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_id text := left(public.norm_avanti_id(p_avanti_id), 40);
  v_dob date := public.norm_dob(p_dob);
  v_ip text := left(coalesce(nullif(trim(p_ip), ''), 'unknown'), 64);
  a public.student_allowlist;
  v_email text;
begin
  if v_id is null then return json_build_object('ok', false, 'reason', 'wrong'); end if;
  -- one try at a time for a network and for an ID: many tries sent at the same moment cannot all pass the limits below before the first is counted
  if v_ip <> 'unknown' then perform pg_advisory_xact_lock(hashtext('avlogin-ip|' || v_ip)); end if;
  perform pg_advisory_xact_lock(hashtext('avlogin-id|' || v_id));
  -- a try that is refused because of a block is recorded without the ID, so blocked tries never extend or cause the
  -- block of an ID (one network cannot keep other students locked out)
  -- The network limit must not lock out a school, where a whole class shares one internet address (25 Dec 2026: 10 typing mistakes blocked everybody, and
  -- every blocked try made the block longer). So it counts only wrong tries that were not followed by a right one for the same ID from the same network, never the
  -- blocked tries (no ID), and allows 30 in 15 minutes but 150 in a day (fewer guesses a day for an attacker than the old 10 in 15 minutes).
  if (v_ip <> 'unknown' and (select count(*) filter (where l.at > now() - interval '15 minutes') >= 30 or count(*) >= 150 from public.login_attempts l
        where l.ip = v_ip and not l.ok and l.avanti_id is not null and l.at > now() - interval '24 hours'
          and not exists (select 1 from public.login_attempts g where g.avanti_id = l.avanti_id and g.ip = v_ip and g.ok and g.at >= l.at)))
     or (select count(*) from public.login_attempts where avanti_id = v_id and not ok and at > now() - interval '15 minutes') >= 5
     or (select count(*) from public.login_attempts where avanti_id = v_id and not ok and at > now() - interval '24 hours') >= 10 then
    insert into public.login_attempts (ip, avanti_id, ok) values (v_ip, null, false);
    return json_build_object('ok', false, 'reason', 'too_many');
  end if;
  select * into a from public.student_allowlist where avanti_id = v_id and source = 'avanti' for update;
  if a.avanti_id is null or v_dob is null
     or not (case when a.dob is not null then a.dob = v_dob
                  else a.dob_hash is not null and extensions.crypt(to_char(v_dob, 'YYYY-MM-DD'), a.dob_hash) = a.dob_hash end) then
    insert into public.login_attempts (ip, avanti_id, ok) values (v_ip, v_id, false);
    return json_build_object('ok', false, 'reason', 'wrong');
  end if;
  v_email := coalesce((select lower(u.email) from auth.users u join public.profiles p on p.id = u.id where p.avanti_id = v_id),
                      'avanti-' || lower(regexp_replace(v_id, '[^A-Za-z0-9]', '', 'g')) || '@students.avanti-id.local');
  -- IDs like AV.001 and AV001 map to the same login: never give one student's account to another ID
  if exists (select 1 from auth.users u join public.profiles p on p.id = u.id
              where lower(u.email) = v_email and p.avanti_id is not null and p.avanti_id <> v_id) then
    insert into public.login_attempts (ip, avanti_id, ok) values (v_ip, v_id, false);
    return json_build_object('ok', false, 'reason', 'wrong');
  end if;
  update public.student_allowlist set failed_attempts = 0, locked_until = null, dob = coalesce(dob, v_dob), dob_hash = null where avanti_id = v_id;
  perform public.sync_student_profile(v_id);
  insert into public.login_attempts (ip, avanti_id, ok) values (v_ip, v_id, true);
  delete from public.login_attempts where at < now() - interval '30 days';
  insert into public.pending_avanti (email, avanti_id) values (v_email, v_id)
    on conflict (email) do update set avanti_id = excluded.avanti_id, created_at = now();
  return json_build_object('ok', true, 'avanti_id', v_id, 'email', v_email);
end $$;

-- -------------------------------------------------------------------------------------
-- 3. Sign-up triggers
--    * Every new account gets a profile.
--    * Only Google accounts and server-made Avanti ID accounts may be created
--      (email/password and other sign-ups are refused).
--    * Staff: a Google identity whose verified email ends with @avantifellows.org.
-- -------------------------------------------------------------------------------------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_provider text := coalesce(new.raw_app_meta_data->>'provider', '');
  v_av text;
  a public.student_allowlist;
begin
  select avanti_id into v_av from public.pending_avanti where email = lower(new.email) and created_at > now() - interval '5 minutes';
  -- Google and Discord (owner's order, 5 Dec 2026) sign in with OAuth; Telegram accounts are made only by the Edge Function telegram-login
  -- (service role), which marks them in app_metadata (a user can never set app_metadata) and gives them a placeholder address
  if v_av is null and v_provider not in ('google', 'discord', 'telegram') then
    raise exception 'Please sign in with Google, Discord or Telegram';
  end if;
  if v_provider = 'telegram' then
    insert into public.profiles (id, trial_until, email, full_name, telegram_id)
    values (new.id, now() + interval '7 days', null, left(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), 120), (new.raw_app_meta_data->>'telegram_id')::bigint)
    on conflict (id) do nothing;
    return new;
  end if;
  if v_av is not null then
    select * into a from public.student_allowlist where avanti_id = v_av and source = 'avanti';
    if a.avanti_id is null then raise exception 'Only Avanti students can sign in with an Avanti ID'; end if;
    insert into public.profiles (id, email, full_name, institute, class, stream, category, gender, batch, session, avanti_id, is_avanti, premium_until)
    values (new.id, null, a.full_name, a.school, a.class, a.stream, a.category, a.gender, a.batch, a.session, v_av, true, a.premium_until)
    on conflict (id) do nothing;
    delete from public.pending_avanti where email = lower(new.email);
  else
    insert into public.profiles (id, trial_until, email, full_name)   -- every new account gets one week of Premium, once
    values (new.id, now() + interval '7 days', lower(new.email), left(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), 120))
    on conflict (id) do nothing;
    -- an address the provider has not verified (Discord can report one) never claims a row of the Avanti list
    if v_provider = 'discord' and new.email_confirmed_at is null then return new; end if;
    select * into a from public.student_allowlist where email is not null and lower(email) = lower(new.email);
    if a.avanti_id is not null then perform public.link_student_account(new.id, a.avanti_id); end if;
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.handle_identity() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_mail text := lower(coalesce(new.identity_data->>'email', ''));
begin
  if new.provider = 'google'
     and v_mail like '%@avantifellows.org'
     and lower(coalesce(new.identity_data->>'email_verified', '')) in ('true', 't', '1')
     and exists (select 1 from auth.users u where u.id = new.user_id and lower(u.email) = v_mail) then
    update public.profiles set is_staff = true, plan = 'staff', updated_at = now()
     where id = new.user_id and (not is_staff or plan <> 'staff');
  end if;
  return new;
end $$;

drop trigger if exists on_auth_identity_saved on auth.identities;
create trigger on_auth_identity_saved after insert or update on auth.identities
  for each row execute function public.handle_identity();

-- -------------------------------------------------------------------------------------
-- 4. Profile functions used by the website
-- -------------------------------------------------------------------------------------
-- "From where did you get to know about us?" (asked once, after the first sign-in)
alter table public.profiles add column if not exists heard_from text;
alter table public.profiles add column if not exists heard_other text;
-- Mobile number (owner's order, 5 Dec 2026): asked after sign-up, changeable in the profile. Stored as +91 and 10 digits.
alter table public.profiles add column if not exists mobile text check (mobile ~ '^\+91[6-9][0-9]{9}$');
-- Telegram sign-in (owner's order, 5 Dec 2026): Telegram gives no email, only its own user id. Written only by the Edge Function telegram-login.
alter table public.profiles add column if not exists telegram_id bigint unique;

create or replace function public.my_profile() returns json
language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  if auth.uid() is null then return null; end if;
  select * into p from public.profiles where id = auth.uid();
  if p.id is null then return null; end if;
  if p.plan <> public.plan_of(p) or p.last_seen is null or p.last_seen < now() - interval '10 minutes' then   -- a paid year or the free week ended: Free
    update public.profiles set plan = public.plan_of(p), last_seen = now() where id = p.id returning * into p;
  end if;
  return json_build_object('id', p.id, 'email', p.email, 'role', p.role, 'plan', public.plan_of(p), 'plan_label', public.plan_label(p),
    'premium_until', p.premium_until, 'trial_until', p.trial_until, 'is_staff', p.is_staff, 'is_avanti', p.is_avanti, 'avanti_id', p.avanti_id,
    'full_name', p.full_name, 'occupation', p.occupation, 'institute', p.institute, 'class', p.class, 'classes', public.class_list(), 'mobile', p.mobile,
    'heard_from', p.heard_from, 'heard_other', p.heard_other, 'profile_done', p.profile_done,
    'registered_at', p.created_at, 'premium_since', p.premium_since, 'telegram', p.telegram_id is not null,
    'price_paise', public.price_paise(), 'is_admin', public.is_admin());
end $$;


-- Saves the learner's own details. Every field may be left blank, and everything can be changed at any time; nothing here changes a right.
create or replace function public.save_my_profile(p jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare v_mob text := regexp_replace(coalesce(p ->> 'mobile', ''), '[\s()-]', '', 'g'); v_class text := public.norm_class(left(p ->> 'class', 20));
begin
  if auth.uid() is null then raise exception 'Please sign in again'; end if;
  if v_mob <> '' then
    v_mob := regexp_replace(v_mob, '^(\+91|91|0)(?=[6-9][0-9]{9}$)', '');
    if v_mob !~ '^[6-9][0-9]{9}$' then raise exception 'Please enter a 10-digit Indian mobile number, or leave the field blank.'; end if;
  end if;
  update public.profiles set
    full_name = left(nullif(trim(p ->> 'full_name'), ''), 120),
    mobile = case when v_mob = '' then null else '+91' || v_mob end,
    occupation = case when p ->> 'occupation' in ('Student', 'Teacher', 'Working', 'Other') then p ->> 'occupation' end,
    institute = left(nullif(trim(p ->> 'institute'), ''), 160),
    class = case when v_class = any (public.class_list()) then v_class end,
    heard_from = case when p ->> 'heard_from' in ('Discord/Reddit', 'Friend/Teacher', 'Google/Bing', 'Other') then p ->> 'heard_from' else heard_from end,
    profile_done = true, updated_at = now()
   where id = auth.uid();
  return public.my_profile();
end $$;

-- The signed-in user's own mobile number: Indian mobile, 10 digits starting 6 to 9 (a leading +91, 91 or 0 and spaces or dashes are allowed).
-- An empty value removes it. Changeable at any time by the user.
create or replace function public.set_my_mobile(p_mobile text) returns json
language plpgsql security definer set search_path = public as $$
declare v text := regexp_replace(coalesce(p_mobile, ''), '[\s()-]', '', 'g');
begin
  if auth.uid() is null then raise exception 'Please sign in again'; end if;
  if v = '' then update public.profiles set mobile = null, updated_at = now() where id = auth.uid(); return public.my_profile(); end if;
  v := regexp_replace(v, '^(\+91|91|0)(?=[6-9][0-9]{9}$)', '');
  if v !~ '^[6-9][0-9]{9}$' then raise exception 'Please enter a 10-digit Indian mobile number.'; end if;
  update public.profiles set mobile = '+91' || v, updated_at = now() where id = auth.uid();
  return public.my_profile();
end $$;

-- -------------------------------------------------------------------------------------
-- 5. Payments (Razorpay). Written only by the razorpay Edge Function (service role).
-- -------------------------------------------------------------------------------------
create table if not exists public.payments (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  provider     text not null default 'razorpay',
  order_id     text not null unique,
  payment_id   text unique,
  amount_paise integer not null check (amount_paise > 0),
  currency     text not null default 'INR',
  status       text not null default 'created' check (status in ('created', 'paid', 'failed')),
  error        text,
  created_at   timestamptz not null default now(),
  paid_at      timestamptz,
  updated_at   timestamptz not null default now()
);
create index if not exists payments_user on public.payments (user_id, created_at desc);
-- Date of Premium purchase for accounts that paid before premium_since existed: the earliest paid payment (others stay empty).
update public.profiles p set premium_since = x.first_paid
  from (select user_id, min(coalesce(paid_at, created_at)) as first_paid from public.payments where status = 'paid' group by user_id) x
 where p.id = x.user_id and p.premium_since is null;

-- Marks the order paid and gives one year of Premium (added on top of any time left). Safe to call twice.
-- premium_since (Date of Premium purchase) becomes now unless a Premium is still running (then its start date is kept).
create or replace function public.grant_premium(p_order_id text, p_payment_id text, p_amount_paise integer) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_uid uuid; v_amt integer; v_status text;
begin
  select user_id, amount_paise, status into v_uid, v_amt, v_status from public.payments where order_id = p_order_id for update;
  if v_uid is null then raise exception 'Unknown order %', p_order_id; end if;
  if v_status = 'paid' then return false; end if;
  if p_amount_paise is distinct from v_amt then raise exception 'Amount does not match the order'; end if;
  update public.payments set status = 'paid', payment_id = p_payment_id, error = null, paid_at = now(), updated_at = now()
   where order_id = p_order_id;
  update public.profiles
     set premium_until = greatest(coalesce(premium_until, now()), coalesce(trial_until, now()), now()) + interval '1 year',   -- the days left of Premium or of the free week are not lost
         premium_since = case when not is_staff and (is_avanti or premium_until > now()) then coalesce(premium_since, now()) else now() end,
         plan = case when is_staff then 'staff' else 'premium' end, updated_at = now()
   where id = v_uid;
  insert into public.email_queue (user_id, kind, payload)
  select v_uid, 'membership', jsonb_build_object('amount_paise', p_amount_paise, 'payment_id', p_payment_id, 'order_id', p_order_id, 'until', pr.premium_until)
    from public.profiles pr where pr.id = v_uid;
  return true;
end $$;

create or replace function public.mark_payment_failed(p_order_id text, p_payment_id text, p_error text) returns void
language sql security definer set search_path = public as $$
  update public.payments set status = 'failed', payment_id = coalesce(payment_id, p_payment_id), error = left(p_error, 300), updated_at = now()
   where order_id = p_order_id and status = 'created';
$$;

-- -------------------------------------------------------------------------------------
-- 6. Saved worksheets (Premium): a named list of question IDs
-- -------------------------------------------------------------------------------------
create table if not exists public.worksheets (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 200),
  question_ids text[] not null default '{}' check (cardinality(question_ids) <= 300),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists worksheets_owner on public.worksheets (owner_id, updated_at desc);

-- -------------------------------------------------------------------------------------
-- 7. Tests. The questions are copied into the test when it is saved, so a test never
--    changes if the question bank changes later. Each test has a unique share code.
-- -------------------------------------------------------------------------------------
create or replace function public.new_test_code() returns text
language sql volatile security definer set search_path = public, extensions as $$
  select string_agg(substr('abcdefghjkmnpqrstuvwxyz23456789', (get_byte(b, i) % 31) + 1, 1), '')
  from (select extensions.gen_random_bytes(10) as b) x, generate_series(0, 9) as i
$$;

create table if not exists public.tests (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique default public.new_test_code(),
  owner_id      uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title         text not null check (char_length(title) between 1 and 200),
  duration_min  integer not null check (duration_min between 1 and 600),
  marks_correct numeric not null default 4 check (marks_correct > 0 and marks_correct <= 100),
  marks_wrong   numeric not null default 1 check (marks_wrong >= 0 and marks_wrong <= 100),
  target_class  text,     -- old single values (kept for older tests; new tests use the lists below)
  target_stream text,
  school        text,
  -- [{ "id", "type": MCQ|MSQ|Numerical, "q", "o": [..], "a", "ch", "chn", "tp", "f": {svg} }]
  questions     jsonb not null check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) between 1 and 200),
  n_questions   integer generated always as (jsonb_array_length(questions)) stored,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
-- Extra schools for one test (admin only): the test is for `school` and for every school listed here.
alter table public.tests add column if not exists schools text[];
create index if not exists tests_owner on public.tests (owner_id, created_at desc);
alter table public.tests add column if not exists target_classes text[];
alter table public.tests add column if not exists target_streams text[];
-- old column, not used any more
alter table public.tests add column if not exists link_only boolean not null default false;
-- reading time (CBSE: 5 minutes to read the paper before writing; no answer can be given in it): counted on top of duration_min
alter table public.tests add column if not exists reading_min integer not null default 0;
alter table public.tests add column if not exists audience text not null default 'self';
alter table public.tests add column if not exists personal boolean not null default false;
alter table public.tests add column if not exists paper_key text;
-- v1301. Who a test is for: 'self' (only its owner) or 'all' (made by the admin, for every learner). No other kind and no sharing by link.
alter table public.tests drop constraint if exists tests_audience_check;
drop trigger if exists tests_guard on public.tests;
drop trigger if exists tests_school on public.tests;
update public.tests set audience = case when audience in ('all_students', 'all_teachers') then 'all' else 'self' end where audience not in ('self', 'all');
alter table public.tests alter column audience set default 'self';
alter table public.tests add constraint tests_audience_check check (audience in ('self', 'all'));
alter table public.profiles add column if not exists links_made integer not null default 0;

-- Once a student has submitted, the questions and marking of a test are frozen (title, dates and on/off can still change).
create or replace function public.tests_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if (new.questions is distinct from old.questions or new.marks_correct is distinct from old.marks_correct
      or new.marks_wrong is distinct from old.marks_wrong)
     and exists (select 1 from public.attempts a where a.test_id = old.id and a.status = 'submitted') then
    raise exception 'This test has already been submitted by learners, so its questions and marks cannot change. Make a copy instead.';
  end if;
  return new;
end $$;

-- Limits for every test, and who it is for: only the admin makes tests for everybody.
create or replace function public.tests_school() returns trigger
language plpgsql security definer set search_path = public as $$
declare o public.profiles;
begin
  select * into o from public.profiles where id = new.owner_id;
  -- limits that no real use reaches, so one account cannot fill the database: 8 MB for one test, 100 new tests in 24 hours (not for the admin)
  if (tg_op = 'INSERT' or new.questions is distinct from old.questions) and octet_length(new.questions::text) > 8000000 then
    raise exception 'This test is too large. Please use fewer questions.';
  end if;
  if tg_op = 'INSERT' and not public.admin_of(o)
     and (select count(*) from public.tests x where x.owner_id = o.id and x.created_at > now() - interval '1 day') >= 100 then
    raise exception 'You made 100 tests in the last 24 hours. Please try again tomorrow.';
  end if;
  if not public.admin_of(o) then new.audience := 'self'; end if;
  new.school := null; new.schools := null; new.link_only := false;
  return new;
end $$;

-- -------------------------------------------------------------------------------------
-- 8. Attempts and per-question results (written only by the functions below)
-- -------------------------------------------------------------------------------------
create table if not exists public.attempts (
  id             uuid primary key default gen_random_uuid(),
  test_id        uuid not null references public.tests(id) on delete cascade,
  user_id        uuid not null references public.profiles(id) on delete cascade,
  status         text not null default 'in_progress' check (status in ('in_progress', 'submitted')),
  started_at     timestamptz not null default now(),
  saved_at       timestamptz,
  submitted_at   timestamptz,
  answers        jsonb not null default '{}'::jsonb,  -- { "<question id>": { "r": "B" | ["A","C"] | "12.5", "t": seconds, "m": marked } }
  tab_switches   integer not null default 0,
  student_name   text,
  school         text,
  class          text,
  stream         text,
  category       text,
  gender         text,
  score          numeric,
  max_score      numeric,
  correct        integer,
  wrong          integer,
  skipped        integer,
  time_taken_sec integer,
  unique (test_id, user_id)
);
alter table public.attempts add column if not exists category text;
alter table public.attempts add column if not exists gender text;
alter table public.attempts add column if not exists session text;
create index if not exists attempts_test on public.attempts (test_id, status);
create index if not exists attempts_user on public.attempts (user_id, started_at desc);

create table if not exists public.attempt_items (
  attempt_id     uuid not null references public.attempts(id) on delete cascade,
  pos            integer not null,
  qid            text not null,
  qtype          text,
  response       text,
  correct_answer text,
  status         text not null check (status in ('correct', 'wrong', 'skipped')),
  marks          numeric not null,
  time_sec       integer not null default 0,
  chapter        text,
  topic          text,
  primary key (attempt_id, pos)
);

drop trigger if exists tests_guard on public.tests;
create trigger tests_guard before update on public.tests for each row execute function public.tests_guard();
drop trigger if exists tests_school on public.tests;
create trigger tests_school before insert or update on public.tests for each row execute function public.tests_school();

-- -------------------------------------------------------------------------------------
-- 9. Row-level security: on for every table. Browsers can read only their own rows.
-- -------------------------------------------------------------------------------------
alter table public.profiles                 enable row level security;
alter table public.student_allowlist        enable row level security;
alter table public.student_allowlist_import enable row level security;
alter table public.login_attempts           enable row level security;
alter table public.pending_avanti           enable row level security;
alter table public.payments                 enable row level security;
alter table public.worksheets               enable row level security;
alter table public.tests                    enable row level security;
alter table public.attempts                 enable row level security;
-- Test clock: active time only (elapsed_sec); it waits while the power or internet is gone. 5 violations (leaving the test
-- screen or full screen) submit the attempt automatically. last_beat is only the time of the last save.
alter table public.attempts add column if not exists elapsed_sec integer not null default 0;
alter table public.attempts add column if not exists last_beat timestamptz;
update public.attempts a set last_beat = now(), elapsed_sec = least(extract(epoch from (now() - a.started_at))::integer, 86400) where a.status = 'in_progress' and a.last_beat is null;
-- CBSE questions with an OR choice: which half the student answered ('A' or 'B')
alter table public.attempt_items add column if not exists alt text;
alter table public.attempt_items drop constraint if exists attempt_items_status_check;
alter table public.attempt_items add constraint attempt_items_status_check check (status in ('correct', 'wrong', 'skipped', 'partial'));
alter table public.attempt_items            enable row level security;

-- Nothing in these tables is writable from a browser except worksheets and tests (own rows, checked below).
revoke all on public.student_allowlist, public.student_allowlist_import, public.login_attempts, public.pending_avanti from anon, authenticated;
revoke all on public.profiles, public.payments, public.attempts, public.attempt_items from anon, authenticated;
revoke all on public.worksheets, public.tests from anon, authenticated;
-- profiles, attempts and attempt_items are read only through the functions below (attempt_items holds answer keys)
grant select on public.payments to authenticated;
grant select, delete on public.worksheets, public.tests to authenticated;
grant insert (title, question_ids), update (title, question_ids, updated_at) on public.worksheets to authenticated;
grant insert (title, duration_min, marks_correct, marks_wrong, questions, is_active, audience),
      update (title, duration_min, marks_correct, marks_wrong, questions, is_active)
   on public.tests to authenticated;

drop policy if exists profiles_own on public.profiles;
create policy profiles_own on public.profiles for select to authenticated using (id = auth.uid());

drop policy if exists payments_own on public.payments;
create policy payments_own on public.payments for select to authenticated using (user_id = auth.uid());

drop policy if exists attempts_own on public.attempts;
create policy attempts_own on public.attempts for select to authenticated using (user_id = auth.uid());

drop policy if exists attempt_items_own on public.attempt_items;
create policy attempt_items_own on public.attempt_items for select to authenticated
  using (exists (select 1 from public.attempts a where a.id = attempt_id and a.user_id = auth.uid()));

drop policy if exists worksheets_select on public.worksheets;
drop policy if exists worksheets_insert on public.worksheets;
drop policy if exists worksheets_update on public.worksheets;
drop policy if exists worksheets_delete on public.worksheets;
create policy worksheets_select on public.worksheets for select to authenticated using (owner_id = auth.uid());
create policy worksheets_insert on public.worksheets for insert to authenticated with check (owner_id = auth.uid() and public.has_premium());
create policy worksheets_update on public.worksheets for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid() and public.has_premium());
create policy worksheets_delete on public.worksheets for delete to authenticated using (owner_id = auth.uid());

drop policy if exists tests_select on public.tests;
drop policy if exists tests_insert on public.tests;
drop policy if exists tests_update on public.tests;
drop policy if exists tests_delete on public.tests;
create policy tests_select on public.tests for select to authenticated using (owner_id = auth.uid() or (select public.is_admin()));
create policy tests_insert on public.tests for insert to authenticated with check (owner_id = auth.uid() and public.is_admin());
create policy tests_update on public.tests for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid() and public.is_admin());
create policy tests_delete on public.tests for delete to authenticated using (owner_id = auth.uid());

-- -------------------------------------------------------------------------------------
-- 10. Taking a test
-- -------------------------------------------------------------------------------------

create or replace function public.test_block_reason(t public.tests, me public.profiles) returns text
language plpgsql stable set search_path = public as $$
begin
  if public.admin_of(me) or t.audience = 'all' or t.owner_id = me.id then return null; end if;
  return 'This is a personal test of another learner.';
end $$;

-- The admin's tests, for every learner: shown in a highlighted box on the dashboard and in Tests/Exams.
create or replace function public.admin_tests() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.created_at desc), '[]'::json) from (
    select t.code, t.title, t.duration_min, t.reading_min, t.n_questions, t.created_at,
           (select coalesce(sum(coalesce((e -> 'm' ->> 'c')::numeric, t.marks_correct)), 0) from jsonb_array_elements(t.questions) e) as max_marks,
           a.id as attempt_id, a.status as attempt_status, a.score, a.max_score, a.submitted_at
      from public.tests t left join public.attempts a on a.test_id = t.id and a.user_id = auth.uid()
     where auth.uid() is not null and t.audience = 'all' and t.is_active
     order by t.created_at desc limit 30) x
$$;

-- What the start screen of a test link shows. No questions or answers.
create or replace function public.test_info(p_code text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('title', t.title, 'duration_min', t.duration_min, 'reading_min', t.reading_min, 'n_questions', t.n_questions,
           'marks_correct', t.marks_correct, 'marks_wrong', t.marks_wrong, 'is_active', t.is_active,
           'is_owner', t.owner_id = auth.uid(), 'by_admin', t.audience = 'all',
           'attempt_id', a.id, 'attempt_status', a.status,
           'for_me', public.test_block_reason(t, me) is null, 'blocked', public.test_block_reason(t, me), 'audience', t.audience,
           -- a section with a choice ("attempt any 5 of 10", m.max) counts only that many questions
           'max_marks', (select coalesce(sum(g.c * case when g.mx is null then g.n else least(g.n, g.mx) end), 0) from (
               select e ->> 'sec' as sec, coalesce((e -> 'm' ->> 'c')::numeric, t.marks_correct) as c, (e -> 'm' ->> 'max')::integer as mx, count(*) as n
                 from jsonb_array_elements(t.questions) e group by 1, 2, 3) g),
           'sections', (select coalesce(json_agg(json_build_object('sec', k.sec, 'type', k.type, 'sj', k.sj, 'n', k.n, 'c', k.c, 'w', k.w, 'p', k.p, 'mx', k.mx) order by k.first), '[]'::json) from (
               select e ->> 'sec' as sec, e ->> 'type' as type, count(*) as n, coalesce((e -> 'm' ->> 'c')::numeric, t.marks_correct) as c, (e -> 'm' ->> 'w')::numeric as w,
                      coalesce((e -> 'm' ->> 'p')::boolean, false) as p, e ->> 'sj' as sj, (e -> 'm' ->> 'max')::integer as mx, min(o) as first
                 from jsonb_array_elements(t.questions) with ordinality z(e, o) group by 1, 2, 4, 5, 6, 7, 8) k))
    from public.tests t
    join public.profiles me on me.id = auth.uid()
    left join public.attempts a on a.test_id = t.id and a.user_id = auth.uid()
   where t.code = lower(trim(p_code)) and auth.uid() is not null
$$;

-- Grades one attempt from its saved answers, writes attempt_items and the totals. Internal: not callable from browsers.
create or replace function public.grade_attempt(p_attempt uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  a public.attempts; t public.tests; q jsonb; i integer; r jsonb; v_resp text; v_key text; v_type text;
  v_status text; v_marks numeric; v_t integer; s_t bigint := 0; lo numeric; hi numeric; v numeric; m text[];
  v_c numeric; v_w numeric; v_p boolean; v_pp boolean; v_alt text; v_qid text; chosen text[]; keys text[];
  s_score numeric := 0; s_max numeric := 0; s_c integer := 0; s_w integer := 0; s_s integer := 0;
  v_ps jsonb; v_pexam text; mm jsonb;
  v_max integer; v_sk text; v_lim jsonb := '{}'::jsonb; v_over boolean;   -- a section with a choice ("attempt any 5 of the 10 questions")
begin
  select * into a from public.attempts where id = p_attempt for update;
  select * into t from public.tests where id = a.test_id;
  -- a test made from a past paper: that paper's official marking scheme (paper_marking), when stored, decides the marks
  if t.paper_key is not null then
    select pm.scheme, pm.exam into v_ps, v_pexam from public.paper_marking pm where pm.paper_key = t.paper_key;
  end if;
  delete from public.attempt_items where attempt_id = a.id;
  for q, i in select e.value, e.ordinality from jsonb_array_elements(t.questions) with ordinality e loop
    -- marks of this question: its own scheme (q.m = {c: marks for correct, w: negative marks, p: partial marking}) or the test's marks (older tests)
    v_c := coalesce((q -> 'm' ->> 'c')::numeric, t.marks_correct);
    v_w := (q -> 'm' ->> 'w')::numeric;
    v_p := coalesce((q -> 'm' ->> 'p')::boolean, false);
    v_max := (q -> 'm' ->> 'max')::integer;   -- only this many answers of the section count (JEE Main 2021 to 2024, Section B: any 5 of 10)
    v_pp := coalesce((q -> 'm' ->> 'pp')::boolean, false);   -- step marking (CBSE Sections B to E): marks for each correct option, 0 if a wrong one is ticked
    -- answers are saved under p1, p2, ... (the position); older attempts used the question id
    r := coalesce(a.answers -> ('p' || i) -> 'r', a.answers -> (q->>'id') -> 'r');
    v_resp := coalesce(a.answers -> ('p' || i) ->> 't', a.answers -> (q->>'id') ->> 't');
    v_t := case when v_resp ~ '^\d{1,6}(\.\d+)?$' then least(v_resp::numeric, 86400)::integer else 0 end;
    v_type := coalesce(q->>'type', 'MCQ');
    v_key := upper(trim(coalesce(q->>'a', '')));
    v_qid := q->>'id'; v_alt := null;
    -- a question with an OR choice carries the other half in q.alt; the student's pick is saved with the answer
    if q ? 'alt' then
      v_alt := case when coalesce(a.answers -> ('p' || i) ->> 'alt', a.answers -> (q->>'id') ->> 'alt') = 'B' then 'B' else 'A' end;
      if v_alt = 'B' then v_key := upper(trim(coalesce(q->'alt'->>'a', ''))); v_type := coalesce(q->'alt'->>'type', v_type); v_qid := coalesce(q->'alt'->>'rid', v_qid); end if;
    end if;
    if v_ps is not null and not coalesce((q ->> 'nk')::boolean, false) then
      mm := public.scheme_rule(v_ps, q, v_type);
      if mm is not null then
        v_c := coalesce((mm ->> 'c')::numeric, v_c); v_w := coalesce((mm ->> 'w')::numeric, 0);
        v_p := coalesce((mm ->> 'p')::boolean, false); v_pp := coalesce((mm ->> 'pp')::boolean, false); v_max := (mm ->> 'max')::integer;
      end if;
    end if;
    if coalesce(v_pexam, '') ilike 'CBSE%' then v_w := 0; end if;   -- CBSE: a wrong answer never loses marks
    v_resp := case jsonb_typeof(r)
                when 'array'  then (select string_agg(distinct upper(trim(x)), ',' order by upper(trim(x))) from jsonb_array_elements_text(r) x where trim(x) <> '')   -- an option ticked twice counts once
                when 'string' then nullif(upper(trim(r #>> '{}')), '')
                when 'number' then r::text
                else null end;
    -- a section with a choice: the maximum marks count v_max questions, and so do the student's answers (the first v_max answered ones; the test screen
    -- does not let the student answer more). A BONUS question that was answered uses one of the v_max places; one left blank gives its marks only in a free place.
    v_over := false;
    if v_max is not null then
      v_sk := coalesce(q ->> 'sec', '');
      if not v_lim ? v_sk then
        v_lim := v_lim || jsonb_build_object(v_sk, jsonb_build_object('n', 0, 'u', 0, 'f', greatest(v_max - (
          select count(*) from jsonb_array_elements(t.questions) with ordinality z(e, o)
           where coalesce(e ->> 'sec', '') = v_sk
             and coalesce(trim(coalesce(a.answers -> ('p' || o) ->> 'r', a.answers -> (e ->> 'id') ->> 'r')), '') not in ('', '[]')), 0)));
      end if;
      v_lim := jsonb_set(v_lim, array[v_sk, 'n'], to_jsonb((v_lim -> v_sk ->> 'n')::integer + 1));
      if (v_lim -> v_sk ->> 'n')::integer <= v_max then s_max := s_max + v_c; end if;
      if v_resp is not null then
        v_lim := jsonb_set(v_lim, array[v_sk, 'u'], to_jsonb((v_lim -> v_sk ->> 'u')::integer + 1));
        v_over := (v_lim -> v_sk ->> 'u')::integer > v_max;
      elsif v_key = 'BONUS' then
        v_over := (v_lim -> v_sk ->> 'f')::integer <= 0;
        if not v_over then v_lim := jsonb_set(v_lim, array[v_sk, 'f'], to_jsonb((v_lim -> v_sk ->> 'f')::integer - 1)); end if;
      end if;
    else
      s_max := s_max + v_c;
    end if;
    v_marks := 0;
    if v_over then
      v_status := 'skipped';   -- more answers than the section allows: this one is not counted
    elsif v_key = 'BONUS' and not coalesce((q ->> 'nk')::boolean, false) then
      v_status := 'correct'; v_marks := v_c;   -- a BONUS question: every student gets the full marks, answered or not (owner's rule)
    elsif v_resp is null or v_key = '' or coalesce((q ->> 'nk')::boolean, false) or v_type = 'WRITTEN' then
      v_status := 'skipped';   -- not answered, or no answer key available (c = 0 for these): never marked right or wrong
    elsif v_type = 'Numerical' then
      m := regexp_match(v_key, '^(-?\d+(?:\.\d+)?)\s*TO\s*(-?\d+(?:\.\d+)?)$');
      if m is not null then lo := least(m[1]::numeric, m[2]::numeric); hi := greatest(m[1]::numeric, m[2]::numeric);
      elsif v_key ~ '^-?\d+(\.\d+)?$' then lo := v_key::numeric; hi := lo;
      elsif v_key ~ '^-?\d+(\.\d+)?(\s*OR\s*-?\d+(\.\d+)?)+$' and v_resp ~ '^-?\d+(\.\d+)?$' then
        -- several accepted values, e.g. "3 OR 9": right when the answer equals any of them
        lo := (select x::numeric from regexp_split_to_table(v_key, '\s*OR\s*') x order by abs(x::numeric - v_resp::numeric) limit 1); hi := lo;
      else lo := null; end if;
      if v_resp ~ '^-?\d+(\.\d+)?$' and lo is not null then
        v := v_resp::numeric;
        if (lo = hi and abs(v - lo) <= 0.01) or (lo <> hi and v >= lo - 0.005 and v <= hi + 0.005) then
          v_status := 'correct'; v_marks := v_c; else v_status := 'wrong'; v_marks := -coalesce(v_w, 0); end if;
      else v_status := 'wrong'; v_marks := -coalesce(v_w, 0); end if;
    elsif v_type = 'MSQ' then
      -- each option counts once (a repeated letter sent by hand must never add marks)
      keys := array(select distinct k from unnest(string_to_array(replace(v_key, ' ', ''), ',')) k where k <> '');
      chosen := array(select distinct c from unnest(string_to_array(replace(v_resp, ' ', ''), ',')) c where c <> '');
      if cardinality(chosen) = 0 or cardinality(keys) = 0 then v_status := 'skipped'; v_marks := 0;
      elsif v_pp then
        -- step marking: ticking any wrong option = 0; all correct options = full marks; otherwise an equal share for each correct option ticked
        if exists (select 1 from unnest(chosen) c where c <> all (keys)) then v_status := 'wrong'; v_marks := 0;
        elsif chosen @> keys and keys @> chosen then v_status := 'correct'; v_marks := v_c;
        else v_status := 'partial'; v_marks := round(v_c * array_length(chosen, 1)::numeric / array_length(keys, 1), 2); end if;
      elsif v_p then
        -- partial marking (JEE Advanced "one or more correct"): any wrong option chosen = negative; all correct options = full marks;
        -- otherwise one mark per correct option chosen (3 of 4, 2 of 3 or more, 1 of 2 or more)
        if exists (select 1 from unnest(chosen) c where c <> all (keys)) then v_status := 'wrong'; v_marks := -coalesce(v_w, 0);
        elsif chosen @> keys and keys @> chosen then v_status := 'correct'; v_marks := v_c;
        else v_status := 'partial'; v_marks := least(array_length(chosen, 1), v_c); end if;
      elsif chosen @> keys and keys @> chosen then
        v_status := 'correct'; v_marks := v_c;
      else v_status := 'wrong'; v_marks := -coalesce(v_w, 0); end if;
    elsif v_type = 'SUBJ' then  -- board-paper written questions: the student picks the matching final answer (A to H); no negative marking
      if v_resp = v_key then v_status := 'correct'; v_marks := v_c; else v_status := 'wrong'; v_marks := -coalesce(v_w, 0); end if;
    else  -- MCQ: negative marking applies to a wrong choice
      if v_resp = v_key then v_status := 'correct'; v_marks := v_c;
      else v_status := 'wrong'; v_marks := -coalesce(v_w, t.marks_wrong); end if;
    end if;
    insert into public.attempt_items (attempt_id, pos, qid, qtype, response, correct_answer, status, marks, time_sec, chapter, topic, alt)
    values (a.id, i, v_qid, v_type, v_resp, case when v_alt = 'B' then q->'alt'->>'a' else q->>'a' end, v_status, v_marks, v_t, q->>'chn', q->>'tp', v_alt);
    s_score := s_score + v_marks; s_t := s_t + coalesce(v_t, 0);
    if v_status in ('correct', 'partial') then s_c := s_c + 1; elsif v_status = 'wrong' then s_w := s_w + 1; else s_s := s_s + 1; end if;
  end loop;
  update public.attempts set status = 'submitted', submitted_at = coalesce(submitted_at, now()),
    score = s_score, max_score = s_max, correct = s_c, wrong = s_w, skipped = s_s,
    -- the time taken (it breaks ties in the ranks): the server's clock, but never less than the time the page itself counted on the questions
    -- (capped by the real time since the start), so blocking the heartbeats does not make a test look fast
    time_taken_sec = least(greatest(a.elapsed_sec - t.reading_min * 60,
                                    least(s_t, greatest(extract(epoch from (coalesce(a.submitted_at, now()) - a.started_at))::bigint - t.reading_min * 60, 0)), 0),
                           t.duration_min * 60)
  where id = a.id;
end $$;

-- The clock counts only the time the test page is really open. The page sends a heartbeat about every 25 seconds (every save is one);
-- each beat adds the time since the last beat, at most 45 seconds. When the power or the internet is gone there are no beats, so the
-- clock waits, and the test carries on from where it stopped when the student opens it again. Leaving the screen is not a pause:
-- it is a violation (5 violations submit the test).
create or replace function public.attempt_beat(p_id uuid) returns public.attempts
language plpgsql security definer set search_path = public as $$
declare a public.attempts;
begin
  update public.attempts set
    elapsed_sec = least(elapsed_sec + least(greatest(extract(epoch from (now() - coalesce(last_beat, now())))::integer, 0), 45), 2000000000),
    last_beat = now()
   where id = p_id and status = 'in_progress' returning * into a;
  if a.id is null then select * into a from public.attempts where id = p_id; end if;
  return a;
end $$;

-- Skip the reading time (CBSE): the writing time starts at once. The clock jumps to the end of the reading time and the start moves back by the skipped part,
-- so the time left, the time taken and the moment the answers open all stay right. Only while the reading time is still running.
create or replace function public.skip_reading(p_attempt uuid) returns json
language plpgsql security definer set search_path = public as $$
declare a public.attempts; t public.tests; v_skip integer;
begin
  select * into a from public.attempts where id = p_attempt and user_id = auth.uid();
  if a.id is null then raise exception 'Test not found'; end if;
  select * into t from public.tests where id = a.test_id;
  a := public.attempt_beat(a.id);
  if a.status = 'in_progress' and t.reading_min > 0 and a.elapsed_sec < t.reading_min * 60 then
    v_skip := t.reading_min * 60 - a.elapsed_sec;
    update public.attempts set elapsed_sec = t.reading_min * 60, started_at = started_at - make_interval(secs => v_skip) where id = a.id returning * into a;
  end if;
  return json_build_object('remaining_sec', greatest((t.duration_min + t.reading_min) * 60 - a.elapsed_sec, 0), 'server_now', now());
end $$;

-- Starts (or resumes) the signed-in student's attempt. Returns the questions WITHOUT answers and WITHOUT their
-- question-bank ids (each question is called p1, p2, ...), so they cannot be looked up in the question bank.
create or replace function public.start_attempt(p_code text) returns json
language plpgsql security definer set search_path = public as $$
declare t public.tests; me public.profiles; a public.attempts;
begin
  if auth.uid() is null then raise exception 'Please sign in to take this test'; end if;
  if public.session_revoked() then raise exception 'This login was signed out on this device. Sign in again to carry on.'; end if;
  perform public.sweep_attempts(auth.uid());   -- a test whose time is over is submitted with the saved answers
  select * into t from public.tests where code = lower(trim(p_code));
  if t.id is null then raise exception 'This test was not found.'; end if;
  select * into me from public.profiles where id = auth.uid();
  select * into a from public.attempts where test_id = t.id and user_id = me.id;
  if a.id is null then
    if not t.is_active then raise exception 'This test is not open right now.'; end if;
    if public.test_block_reason(t, me) is not null then raise exception '%', public.test_block_reason(t, me); end if;
    insert into public.attempts (test_id, user_id, student_name, school, class, stream, category, gender, session, last_beat, elapsed_sec)
    values (t.id, me.id, me.full_name, me.institute, me.class, me.stream, me.category, me.gender, me.session, now(), 0)
    on conflict (test_id, user_id) do nothing;
    select * into a from public.attempts where test_id = t.id and user_id = me.id;
  end if;
  if a.status = 'in_progress' then
    a := public.attempt_beat(a.id);
    if a.elapsed_sec > (t.duration_min + t.reading_min) * 60 + 120 or a.tab_switches >= 5 then
      perform public.grade_attempt(a.id);   -- the time ran out, or 5 violations: submit what was saved
      select * into a from public.attempts where id = a.id;
    end if;
  end if;
  if a.status = 'submitted' then
    return json_build_object('attempt_id', a.id, 'status', 'submitted');
  end if;
  return json_build_object(
    'attempt_id', a.id, 'status', a.status, 'title', t.title, 'duration_min', t.duration_min,
    'marks_correct', t.marks_correct, 'marks_wrong', t.marks_wrong,
    'started_at', a.started_at, 'server_now', now(), 'remaining_sec', greatest((t.duration_min + t.reading_min) * 60 - a.elapsed_sec, 0), 'reading_sec', t.reading_min * 60,
    'answers', a.answers, 'tab_switches', a.tab_switches,
    'saved_at', a.saved_at,   -- time of the last save: the browser puts back its offline copy only when that copy is newer
    'questions', (select json_agg(json_build_object('id', 'p' || o, 'type', e->>'type', 'q', e->'q', 'o', e->'o', 'f', e->'f', 'tp', e->>'tp',
                                                    's', e->>'s', 'sec', e->>'sec', 'sj', e->>'sj', 'mc', e->'m'->'c', 'mw', e->'m'->'w', 'mp', e->'m'->'p', 'mpp', e->'m'->'pp', 'mx', e->'m'->'max',
                                                    'alt', case when e ? 'alt' then json_build_object('type', e->'alt'->>'type', 'q', e->'alt'->'q', 'o', e->'alt'->'o', 'f', e->'alt'->'f') end)
                                  order by o) from jsonb_array_elements(t.questions) with ordinality as x(e, o)));
end $$;

-- Autosave. Accepted until 2 minutes after the time is up.
create or replace function public.save_attempt(p_attempt uuid, p_answers jsonb, p_tab_switches integer) returns json
language plpgsql security definer set search_path = public as $$
declare a public.attempts; t public.tests;
begin
  if public.session_revoked() then raise exception 'This login was signed out on this device. Sign in again to carry on.'; end if;   -- a device that was replaced (one computer, phone and tablet) can no longer save, submit or start a test
  select * into a from public.attempts where id = p_attempt and user_id = auth.uid() for update;
  if a.id is null then raise exception 'Attempt not found'; end if;
  if a.status <> 'in_progress' then return json_build_object('status', a.status); end if;
  select * into t from public.tests where id = a.test_id;
  a := public.attempt_beat(a.id);   -- every save is also a heartbeat: the clock runs only while the page is open
  if a.elapsed_sec > (t.duration_min + t.reading_min) * 60 + 120
     or now() > a.started_at + make_interval(mins => 2 * (t.duration_min + t.reading_min)) + interval '2 minutes' then   -- also the hard limit (twice the time after the start), not only at the next sweep
    return json_build_object('status', 'time_up');
  end if;
  if jsonb_typeof(p_answers) <> 'object' or length(p_answers::text) > 200000 then raise exception 'Answers are not valid'; end if;
  -- reading time (CBSE): nothing can be answered yet, so the saved answers stay as they are (the warnings still count)
  if t.reading_min > 0 and a.elapsed_sec < t.reading_min * 60 - 5 then p_answers := a.answers; end if;
  update public.attempts set answers = p_answers, tab_switches = greatest(tab_switches, least(coalesce(p_tab_switches, 0), 100)), saved_at = now()
   where id = a.id returning * into a;
  if a.tab_switches >= 5 then   -- 5 violations: the test is submitted automatically
    update public.attempts set submitted_at = coalesce(submitted_at, now()) where id = a.id;
    perform public.grade_attempt(a.id);
    return json_build_object('status', 'submitted', 'reason', 'violations', 'attempt_id', a.id);
  end if;
  return json_build_object('status', 'saved', 'server_now', now(), 'remaining_sec', greatest((t.duration_min + t.reading_min) * 60 - a.elapsed_sec, 0), 'reading_sec', t.reading_min * 60, 'violations', a.tab_switches);
end $$;

create or replace function public.submit_attempt(p_attempt uuid, p_answers jsonb, p_tab_switches integer) returns json
language plpgsql security definer set search_path = public as $$
declare a public.attempts; t public.tests;
begin
  if public.session_revoked() then raise exception 'This login was signed out on this device. Sign in again to carry on.'; end if;   -- a device that was replaced (one computer, phone and tablet) can no longer save, submit or start a test
  select * into a from public.attempts where id = p_attempt and user_id = auth.uid() for update;
  if a.id is null then raise exception 'Attempt not found'; end if;
  if a.status = 'submitted' then return json_build_object('attempt_id', a.id, 'status', 'submitted'); end if;
  select * into t from public.tests where id = a.test_id;
  a := public.attempt_beat(a.id);
  -- answers sent after the time (plus 2 minutes) are ignored: the last autosave counts
  if p_answers is not null and jsonb_typeof(p_answers) = 'object' and length(p_answers::text) <= 200000
     and a.elapsed_sec <= (t.duration_min + t.reading_min) * 60 + 120
     and now() <= a.started_at + make_interval(mins => 2 * (t.duration_min + t.reading_min)) + interval '2 minutes'
     and not (t.reading_min > 0 and a.elapsed_sec < t.reading_min * 60 - 5) then   -- nothing is answered during the reading time
    update public.attempts set answers = p_answers, saved_at = now() where id = a.id;
  end if;
  update public.attempts set tab_switches = greatest(tab_switches, least(coalesce(p_tab_switches, 0), 100)) where id = a.id returning * into a;
  perform public.grade_attempt(a.id);
  return json_build_object('attempt_id', a.id, 'status', 'submitted', 'reason', case when a.tab_switches >= 5 then 'violations' end);
end $$;

-- -------------------------------------------------------------------------------------
-- 11. Reports and results. Ranks are worked out here, never in the browser.
-- -------------------------------------------------------------------------------------
create or replace function public.my_attempts() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.started_at desc), '[]'::json) from (
    select a.id, a.status, a.started_at, a.submitted_at, a.score, a.max_score, a.correct, a.wrong, a.skipped, a.time_taken_sec,
           t.title, t.code, t.n_questions, t.duration_min
      from public.attempts a join public.tests t on t.id = a.test_id
     where a.user_id = auth.uid()) x
$$;

create or replace function public.attempt_report(p_attempt uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare a public.attempts; t public.tests; me public.profiles; res json; v_full boolean; v_mine boolean; v_keys boolean;
begin
  select * into a from public.attempts where id = p_attempt;
  if a.id is null then raise exception 'Report not found'; end if;
  select * into t from public.tests where id = a.test_id;
  select * into me from public.profiles where id = auth.uid();
  if a.id is null or not (a.user_id = me.id or public.admin_of(me)) then raise exception 'Report not found'; end if;
    v_mine := a.user_id = me.id;
  -- the correct answers open when the time of the paper is over (the duration of the paper, counted from the student's start, plus any time the clock was paused),
  -- also when the student submitted early; the rest of the report (score, ranks, right or wrong, marks, topic analysis) is shown at once
  v_keys := not v_mine or now() >= a.started_at + make_interval(mins => coalesce(t.duration_min, 180) + t.reading_min);
  -- Premium: also the comparison with everybody who took the test
  v_full := a.user_id <> me.id or public.plan_of(me) in ('premium', 'staff');
  if a.status <> 'submitted' then raise exception 'This test has not been submitted yet'; end if;
  with ranked as (
    select x.id, x.score,
           rank() over (order by x.score desc, x.time_taken_sec asc) as r_all,
           count(*) over () as n_all
      from public.attempts x where x.test_id = t.id and x.status = 'submitted')
  select json_build_object(
    'attempt', json_build_object('id', a.id, 'mine', v_mine, 'user_id', a.user_id, 'score', a.score, 'max_score', a.max_score, 'correct', a.correct, 'wrong', a.wrong,
                 'skipped', a.skipped, 'time_taken_sec', a.time_taken_sec, 'submitted_at', a.submitted_at, 'started_at', a.started_at,
                 'tab_switches', a.tab_switches, 'student_name', a.student_name, 'school', a.school),
    'test', json_build_object('title', t.title, 'code', t.code, 'duration_min', t.duration_min, 'n_questions', t.n_questions,
                 'marks_correct', t.marks_correct, 'marks_wrong', t.marks_wrong),
    'full', v_full,
    'answers_at', case when not v_keys then a.started_at + make_interval(mins => coalesce(t.duration_min, 180) + t.reading_min) end,
    'rank', (select json_build_object('overall', case when v_full then r.r_all end, 'overall_of', case when v_full then r.n_all end) from ranked r where r.id = a.id),
    'stats', case when v_full then (select json_build_object('average', round(avg(score), 2), 'top', max(score)) from public.attempts where test_id = t.id and status = 'submitted') end,
    -- before the answers open, nothing per question can give an answer away: no bank id (it leads to the answer in the bank), no right/wrong, no marks
    'items', (select json_agg(json_build_object('pos', it.pos, 'qid', case when v_keys then it.qid end, 'max', coalesce((q.e->'m'->>'c')::numeric, t.marks_correct), 'sec', q.e->>'sec', 'sj', q.e->>'sj', 'type', it.qtype, 'response', it.response,
                 'correct_answer', case when v_keys then it.correct_answer end,
                 'status', case when v_keys or it.status = 'skipped' then it.status else 'answered' end, 'marks', case when v_keys then it.marks end, 'time_sec', it.time_sec,
                 'chapter', it.chapter, 'topic', it.topic, 'alt', it.alt,
                 'q', case when it.alt = 'B' then q.e->'alt'->'q' else q.e->'q' end, 'o', case when it.alt = 'B' then q.e->'alt'->'o' else q.e->'o' end,
                 'f', case when it.alt = 'B' then q.e->'alt'->'f' else q.e->'f' end) order by it.pos)
                from public.attempt_items it
                left join lateral (select e from jsonb_array_elements(t.questions) with ordinality z(e, o) where z.o = it.pos) q on true
               where it.attempt_id = a.id),
    'topics', (select coalesce(json_agg(tt order by tt.accuracy nulls first, tt.topic), '[]'::json) from (
                 select coalesce(it.topic, 'Other') as topic, it.chapter, count(*) as total,
                        count(*) filter (where it.status in ('correct', 'partial')) as correct, count(*) filter (where it.status = 'wrong') as wrong,
                        count(*) filter (where it.status = 'skipped') as skipped, sum(it.marks) as marks,
                        round(100.0 * count(*) filter (where it.status in ('correct', 'partial')) / nullif(count(*) filter (where it.status <> 'skipped'), 0), 1) as accuracy
                   from public.attempt_items it where it.attempt_id = a.id group by 1, 2) tt)
  ) into res;
  return res;
end $$;

-- The admin's own tests for everybody, with how many learners have submitted or are still writing.
create or replace function public.my_tests() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.created_at desc), '[]'::json) from (
    select t.id, t.code, t.title, t.duration_min, t.n_questions, t.marks_correct, t.marks_wrong, t.is_active, t.created_at, t.updated_at,
           (select count(*) from public.attempts a where a.test_id = t.id and a.status = 'submitted') as submitted,
           (select count(*) from public.attempts a where a.test_id = t.id and a.status = 'in_progress') as in_progress
      from public.tests t where public.is_admin() and t.audience = 'all') x
$$;

-- Admin: everything the results page of one test shows.
create or replace function public.test_results(p_test uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare t public.tests; res json;
begin
  select * into t from public.tests where id = p_test;
  if t.id is null or not public.is_admin() then
    raise exception 'Test not found';
  end if;
  with sub as (
    select a.*, p.avanti_id,
           rank() over (order by a.score desc, a.time_taken_sec asc) as r_all
      from public.attempts a join public.profiles p on p.id = a.user_id
     where a.test_id = t.id and a.status = 'submitted'),
  items as (select it.* from public.attempt_items it join sub on sub.id = it.attempt_id)
  select json_build_object(
    'test', json_build_object('id', t.id, 'title', t.title, 'code', t.code, 'duration_min', t.duration_min, 'n_questions', t.n_questions,
              'marks_correct', t.marks_correct, 'marks_wrong', t.marks_wrong, 'max_score', coalesce((select max(x.max_score) from public.attempts x where x.test_id = t.id and x.status = 'submitted'), t.marks_correct * t.n_questions),   -- per-question / per-paper marks: the graded maximum
              'is_active', t.is_active, 'created_at', t.created_at),
    'summary', (select json_build_object('submitted', count(*), 'average', round(avg(score), 2), 'top', max(score), 'lowest', min(score),
              'median', percentile_cont(0.5) within group (order by score),
              'accuracy', round(100.0 * sum(correct) / nullif(sum(correct + wrong), 0), 1),
              'avg_time_sec', round(avg(time_taken_sec)),
              'in_progress', (select count(*) from public.attempts where test_id = t.id and status = 'in_progress')) from sub),
    'distribution', (select json_agg(json_build_object('from', b * 10, 'to', b * 10 + 10, 'count',
              (select count(*) from sub where least(greatest(floor(100.0 * greatest(score, 0) / nullif(max_score, 0) / 10), 0), 9) = b)) order by b)
              from generate_series(0, 9) b),
    'students', (select coalesce(json_agg(json_build_object('rank', r_all, 'attempt_id', id, 'name', student_name,
              'avanti_id', avanti_id, 'school', school, 'class', class, 'stream', stream, 'category', category, 'gender', gender, 'score', score, 'max_score', max_score,
              'correct', correct, 'wrong', wrong, 'skipped', skipped,
              'accuracy', round(100.0 * correct / nullif(correct + wrong, 0), 1), 'time_taken_sec', time_taken_sec,
              'tab_switches', tab_switches, 'submitted_at', submitted_at) order by r_all, student_name), '[]'::json) from sub),
    'questions', (select coalesce(json_agg(json_build_object('pos', pos, 'qid', qid, 'chapter', chapter, 'topic', topic, 'total', n,
              'correct', c, 'wrong', w, 'skipped', s, 'correct_pct', round(100.0 * c / nullif(n, 0), 1), 'avg_time_sec', round(at)) order by pos), '[]'::json)
              from (select pos, qid, max(chapter) chapter, max(topic) topic, count(*) n, count(*) filter (where status = 'correct') c,
                           count(*) filter (where status = 'wrong') w, count(*) filter (where status = 'skipped') s, avg(time_sec) at
                      from items group by pos, qid) q),
    'topics', (select coalesce(json_agg(json_build_object('chapter', chapter, 'topic', topic, 'answers', n, 'correct', c, 'wrong', w, 'skipped', s,
              'accuracy', round(100.0 * c / nullif(c + w, 0), 1), 'correct_pct', round(100.0 * c / nullif(n, 0), 1)) order by round(100.0 * c / nullif(n, 0), 1) nulls first, topic), '[]'::json)
              from (select chapter, coalesce(topic, 'Other') topic, count(*) n, count(*) filter (where status = 'correct') c,
                           count(*) filter (where status = 'wrong') w, count(*) filter (where status = 'skipped') s
                      from items group by 1, 2) tp)
  ) into res;
  return res;
end $$;







-- Students linked to the student list: copy their details from it (runs every time this file is run).
do $$ begin perform public.sync_student_profile(null); end $$;






-- Admin: every submitted test of one learner (Other Tests Results).
create or replace function public.learner_attempts(p_user uuid) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only the admin can see this'; end if;
  return (select coalesce(json_agg(json_build_object('id', a.id, 'title', t.title, 'submitted_at', a.submitted_at, 'score', a.score,
            'max_score', a.max_score, 'correct', a.correct, 'wrong', a.wrong, 'skipped', a.skipped, 'time_taken_sec', a.time_taken_sec,
            'n_questions', t.n_questions, 'by_admin', t.audience = 'all') order by a.submitted_at desc), '[]'::json)
            from public.attempts a join public.tests t on t.id = a.test_id where a.user_id = p_user and a.status = 'submitted');
end $$;

-- One-time data fixes for older rows (classes, streams, sessions, category / gender, old tests). They run only the
-- first time this file is run after this version; new data is checked when it is saved.
do $datafix$
begin
  if exists (select 1 from public.app_settings where key = 'datafix_v1') then return; end if;
  -- Data fixes for classes, streams and sessions (safe to run again). Old streams: PCM, PCMB → JEE; PCB → NEET;
  -- anything else (Commerce, Arts, Other) is cleared so the student picks a stream again.
  update public.student_allowlist set class = public.norm_class(class) where class is distinct from public.norm_class(class);
  update public.student_allowlist set stream = case when public.norm_stream(stream) in ('JEE', 'NEET', 'KCET (PCM)', 'KCET (PCB)') then public.norm_stream(stream) end
   where stream is distinct from case when public.norm_stream(stream) in ('JEE', 'NEET', 'KCET (PCM)', 'KCET (PCB)') then public.norm_stream(stream) end;
  update public.student_allowlist set session = public.session_for(class, created_at) where session is null and class is not null;
  update public.profiles set class = public.norm_class(class) where class is distinct from public.norm_class(class);
  update public.profiles set stream = case when public.norm_stream(stream) in ('JEE', 'NEET', 'KCET (PCM)', 'KCET (PCB)') then public.norm_stream(stream) end
   where stream is distinct from case when public.norm_stream(stream) in ('JEE', 'NEET', 'KCET (PCM)', 'KCET (PCB)') then public.norm_stream(stream) end;
  update public.profiles p set session = coalesce((select a.session from public.student_allowlist a where a.avanti_id = p.avanti_id), public.session_for(p.class, p.created_at))
   where p.role = 'student' and p.session is null and p.class is not null;
  -- Category / gender: short forms, and rows where the two were swapped
  update public.student_allowlist set category = public.norm_category(gender), gender = public.norm_gender(category)
   where public.norm_gender(category) in ('Male', 'Female', 'Other') and public.norm_category(gender) in ('General', 'Gen-EWS', 'OBC-NCL', 'SC', 'ST');
  update public.student_allowlist set category = public.norm_category(category), gender = public.norm_gender(gender)
   where category is distinct from public.norm_category(category) or gender is distinct from public.norm_gender(gender);
  update public.profiles set category = public.norm_category(gender), gender = public.norm_gender(category)
   where public.norm_gender(category) in ('Male', 'Female', 'Other') and public.norm_category(gender) in ('General', 'Gen-EWS', 'OBC-NCL', 'SC', 'ST');
  update public.profiles set category = public.norm_category(category), gender = public.norm_gender(gender)
   where category is distinct from public.norm_category(category) or gender is distinct from public.norm_gender(gender);
  -- Student profiles with a value outside the lists: cleared, so the student chooses it again
  update public.profiles set
    class = case when class = any (public.class_list()) then class end,
    category = case when category in ('General', 'Gen-EWS', 'OBC-NCL', 'SC', 'ST') then category end,
    gender = case when gender in ('Male', 'Female', 'Other') then gender end
   where role = 'student' and ((class is not null and class <> all (public.class_list()))
     or (category is not null and category not in ('General', 'Gen-EWS', 'OBC-NCL', 'SC', 'ST')) or (gender is not null and gender not in ('Male', 'Female', 'Other')));
  update public.attempts set category = public.norm_category(category), gender = public.norm_gender(gender)
   where category is distinct from public.norm_category(category) or gender is distinct from public.norm_gender(gender);
  update public.attempts set class = public.norm_class(class), stream = public.norm_stream(stream) where class is distinct from public.norm_class(class) or stream is distinct from public.norm_stream(stream);
  -- Older tests: every class / stream when none was chosen
  update public.tests set
    target_classes = case when public.norm_class(target_class) in ('11', '12', 'Dropper') then array[public.norm_class(target_class)] else array['11', '12', 'Dropper'] end,
    target_streams = case when public.norm_stream(target_stream) in ('JEE', 'NEET', 'KCET (PCM)', 'KCET (PCB)') then array[public.norm_stream(target_stream)] else array['JEE', 'NEET', 'KCET (PCM)', 'KCET (PCB)'] end
   where target_classes is null or target_streams is null;

  -- Older teacher tests: tie them to the teacher's school (runs every time this file is run).
  update public.tests t set school = p.school from public.profiles p
   where p.id = t.owner_id and not public.admin_of(p) and p.school is not null and t.school is distinct from p.school;
  insert into public.app_settings (key, value) values ('datafix_v1', now()::text);
end $datafix$;



-- The plan as the admin sees it: 'staff' (Avanti @avantifellows.org account), 'avanti' (Avanti list, Premium included), 'premium' (paid or given), 'trial' (the free week), 'free'.
create or replace function public.plan_label(p public.profiles) returns text
language sql stable set search_path = public as $$
  select case when p.is_staff then 'staff' when p.is_avanti then 'avanti'
              when p.premium_until is not null and p.premium_until > now() then 'premium'
              when p.trial_until is not null and p.trial_until > now() then 'trial' else 'free' end
$$;

-- Admin: give Premium until a date (default one year), put an account on the Avanti list (Premium without an end date) or make it Free.
create or replace function public.admin_set_plan(p_user uuid, p_plan text, p_until date default null) returns json
language plpgsql security definer set search_path = public as $$
declare t public.profiles; v_until timestamptz;
begin
  if not public.is_admin() then raise exception 'Only the admin can change plans'; end if;
  if p_plan not in ('free', 'premium', 'avanti') then raise exception 'Plan must be Free, Premium or Avanti'; end if;
  select * into t from public.profiles where id = p_user;
  if t.id is null then raise exception 'Person not found'; end if;
  if t.is_staff then raise exception 'Avanti staff always have Premium. Their plan cannot be changed here.'; end if;
  if p_plan = 'premium' then
    v_until := coalesce(p_until::timestamptz + interval '18 hours 29 minutes', now() + interval '1 year');   -- to the end of that day in India
    if v_until <= now() then raise exception 'The Premium end date must be in the future'; end if;
  end if;
  update public.profiles set is_avanti = (p_plan = 'avanti'), premium_until = case when p_plan = 'premium' then v_until end,
    trial_until = case when p_plan = 'free' and trial_until > now() then now() else trial_until end,
    plan = case when p_plan = 'free' then 'free' else 'premium' end, updated_at = now() where id = t.id;
  if t.avanti_id is not null then   -- keep the Avanti ID list in step, so a later sync does not undo the change
    update public.student_allowlist set source = case when p_plan = 'avanti' then 'avanti' else 'teacher' end,
           premium_until = case when p_plan = 'premium' then v_until end, updated_at = now() where avanti_id = t.avanti_id;
  end if;
  return json_build_object('ok', true, 'plan', p_plan);
end $$;











-- Numbers shown next to the profile-menu items.
create or replace function public.menu_counts() returns json
language plpgsql stable security definer set search_path = public as $$
declare me public.profiles; v_ad boolean;
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null then return '{}'::json; end if;
  v_ad := public.admin_of(me);
  return json_build_object(
    'personal', (select count(*) from public.attempts a where a.user_id = me.id and a.status = 'submitted'),
    'others', case when v_ad then (select count(*) from public.attempts a where a.user_id <> me.id and a.status = 'submitted') end,
    'users', case when v_ad then (select count(*) from public.profiles) end,
    'care', case when v_ad then (select count(*) from public.care_threads c where c.last_from = 'learner') + (select count(*) from public.care_guests g where g.last_from = 'learner')
                 else (select count(*) from public.care_threads c where c.user_id = me.id and c.last_from = 'admin' and (c.seen_at is null or c.seen_at < c.last_at)) end);
end $$;

-- Help & Support contact (also shown on the login page, so it is readable without signing in).
create or replace function public.support_contact() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('email', (select value from public.app_settings where key = 'support_email'),
                           'phone', nullif((select value from public.app_settings where key = 'support_phone'), ''))
$$;

-- The teachers' chat was removed (version 959). These lines delete its policies, functions and messages if they are still in the database.
do $$
begin
  if to_regclass('realtime.messages') is not null then
    execute 'drop policy if exists teachers_chat_read on realtime.messages';
    execute 'drop policy if exists teachers_chat_write on realtime.messages';
  end if;
end $$;
drop function if exists public.chat_send(text);
drop function if exists public.chat_people(uuid[]);
drop table if exists public.chat_messages;
drop function if exists public.chat_member();

-- -------------------------------------------------------------------------------------
-- 11d. School approval for everyone (version 870). Students and Avanti staff now also need the admin's approval of their
--      school. People who already had a school before this version keep it approved; anything new waits for the admin.
-- -------------------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from public.app_settings where key = 'school_approval_v870') then return; end if;
  update public.profiles set school_approved = true, school_approved_at = coalesce(school_approved_at, now()),
         school_approved_by = coalesce(school_approved_by, 'before v870')
   where school is not null and not school_approved and (role = 'student' or is_staff);
  insert into public.app_settings (key, value) values ('school_approval_v870', now()::text);
end $$;

-- -------------------------------------------------------------------------------------
-- 11f. Question flags (Staff: "write what to correct in this question"), shared by every Staff account.
-- -------------------------------------------------------------------------------------
create table if not exists public.qb_flags (
  qid        text primary key check (char_length(qid) <= 80),
  note       text not null check (char_length(note) between 1 and 2000),
  status     text not null default 'open' check (status in ('open', 'done')),
  meta       jsonb not null default '{}'::jsonb check (length(meta::text) <= 4000),
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.qb_flags enable row level security;
revoke all on public.qb_flags from anon, authenticated;

create or replace function public.qb_flags_list() returns json
language sql stable security definer set search_path = public as $$
  select case when public.is_admin() then (select coalesce(json_agg(json_build_object('id', f.qid, 'note', f.note, 'status', f.status,
           'at', (extract(epoch from f.updated_at) * 1000)::bigint)), '[]'::json) from public.qb_flags f where f.status = 'open')
         else '[]'::json end
$$;
create or replace function public.qb_flag_set(p_qid text, p_note text, p_meta jsonb default '{}'::jsonb) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'The Attention list is for the admin only'; end if;
  if nullif(trim(p_note), '') is null then
    delete from public.qb_flags where qid = p_qid;
  else
    insert into public.qb_flags (qid, note, meta, updated_by) values (left(p_qid, 80), left(trim(p_note), 2000), coalesce(p_meta, '{}'::jsonb), auth.uid())
    on conflict (qid) do update set note = excluded.note, meta = excluded.meta, status = 'open', updated_by = auth.uid(), updated_at = now();
  end if;
  return json_build_object('ok', true);
end $$;

-- -------------------------------------------------------------------------------------
-- 11g. Paid content in Supabase Storage (private bucket "content"). Nothing is public; every file is checked here:
--   qb/..., sol/..., must.json, bank-meta.json  questions, answers, solutions: any signed-in account,
--                                               but NOT while that person is writing a test
--   qb/data/pyq.json, qb/data/nonpyq.json       the WHOLE bank in one file each: the admin only
--   index/..., pyq/..., papers/...              the bank split by .github/scripts/split_content.py (re-run it after pyq.json or
--                                               nonpyq.json change): the light index (no text), one chapter, one past paper:
--                                               any signed-in account, not during a test
--   np/...                                      practice questions of one chapter: Premium (and Staff), not during a test
--   handouts/index.json                         the list of handouts (titles only): any signed-in account
--   handouts/...                                handout PDFs: Premium (and Avanti / Staff) only
--   admin/...                                   Word / PowerPoint export code: the admin only
-- Files are uploaded straight to the bucket (Supabase > Storage, or the scripts with the service role). Browsers can never write.
-- -------------------------------------------------------------------------------------
create or replace function public.content_allowed(p_name text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare me public.profiles; n text := coalesce(p_name, '');
begin
  if auth.uid() is null or n like '%..%' then return false; end if;
  select * into me from public.profiles where id = auth.uid();
  if me.id is null then return false; end if;
  if not public.session_ok() then return false; end if;   -- this device was signed out because the account signed in somewhere else
  if public.admin_of(me) then return true; end if;
  if n like 'admin/backup/%' then return false; end if;   -- copies of live files (may hold the whole bank): the admin only (allowed above)
  if n like 'admin/%' then return me.is_staff and n ~ '^admin/[^/]+[.]js$'; end if;   -- Word / PowerPoint export code: Avanti staff (the admin is allowed above)
  if n = 'handouts/index.json' then return true; end if;
  if n ~ '^handouts/(11M1|12M13)(_|/)' then return true; end if;   -- the first Class 11 and the first Class 12 handout are free for every signed-in account
  if n like 'handouts/%' then return public.plan_of(me) in ('premium', 'staff'); end if;
  if n = 'qb/data/first.json' then return false; end if;   -- the Question Bank's own start file: the admin only (allowed above)
  if n in ('qb/data/pyq.json', 'qb/data/nonpyq.json') then return false; end if;   -- the whole bank in one request: the admin only (allowed above); everybody else reads the split files
  if n like 'np/%' then return public.plan_of(me) in ('premium', 'staff') and not public.in_test(); end if;   -- practice questions of one chapter
  if n like 'index/%' or n like 'pyq/%' or n like 'papers/%' then return not public.in_test(); end if;   -- the light index, one chapter of PYQs, one past paper
  if n in ('qb/data/nonpyq.json', 'qb/data/figures-np.json') or n like 'sol-np/%' then   -- practice questions, their figures and solutions
    return public.plan_of(me) in ('premium', 'staff') and not public.in_test();
  end if;
  if n like 'qb/%' or n like 'sol/%' or n in ('must.json', 'bank-meta.json') then return not public.in_test(); end if;
  return false;
end $$;

do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public) values ('content', 'content', false)
      on conflict (id) do update set public = false;
    execute 'drop policy if exists content_read on storage.objects';
    -- Premium paths (practice questions, their solutions and figures, paid handouts, the export code) are NOT readable here except by the admin:
    -- everybody else gets them only through the Edge Function "content" (supabase/functions/content), which checks every request.
    -- Without this, an account could make a signed link that keeps working for years, after its plan ends and without a login.
    -- Deploy the function BEFORE running this file (boot.js falls back to direct reading only while the function is missing).
    execute $p$create policy content_read on storage.objects for select to authenticated
             using (bucket_id = 'content' and public.content_allowed(name)
                    and (public.is_admin() or name !~ '^(np/|sol-np/|qb/data/nonpyq[.]json$|qb/data/figures-np[.]json$|handouts/|admin/)'))$p$;
  end if;
end $$;

-- Used by the weekly GitHub Action that keeps the free Supabase project awake.
create or replace function public.ping() returns integer language sql stable as $$ select 1 $$;

-- -------------------------------------------------------------------------------------
-- 11h. Personal tests, school people and role requests (version 970)
-- -------------------------------------------------------------------------------------

-- Makes a personal test (the questions are copied in, with their answers, like every test). Anyone may make a test for
-- themselves ('self'). The admin may also make a test for every learner ('all').
drop function if exists public.create_personal_test(text, integer, numeric, numeric, jsonb, text, text);
create table if not exists public.marking_schemes (
  exam           text not null,
  effective_year integer not null default 2027,
  label          text,
  duration_min   integer not null check (duration_min > 0),
  n_questions    integer,
  max_marks      numeric,
  rules          jsonb not null,   -- { types: { MCQ: {c, w, p}, MSQ: {...}, Numerical: {...} }, sections: { B: {c, w} ... }, mix: { MCQ: 20, Numerical: 5 }, notes }
  updated_at     timestamptz not null default now(),
  primary key (exam, effective_year)
);
alter table public.marking_schemes enable row level security;
revoke all on public.marking_schemes from anon, authenticated;
-- c = marks for a correct answer, w = marks lost for a wrong one, p = partial marking. Change a row when an exam changes its scheme: add a NEW
-- effective_year row (tests already taken keep the marks they were made with).
insert into public.marking_schemes (exam, effective_year, label, duration_min, n_questions, max_marks, rules) values
 ('JEE Main', 2027, 'JEE Main (Maths)', 75, 25, 100, '{"types":{"MCQ":{"c":4,"w":1},"MSQ":{"c":4,"w":1},"Numerical":{"c":4,"w":1}},"mix":{"MCQ":20,"Numerical":5}}'),
 ('JEE Advanced', 2027, 'JEE Advanced (Maths, one paper)', 65, 18, 60, '{"types":{"MCQ":{"c":3,"w":1},"MSQ":{"c":4,"w":1,"p":true},"Numerical":{"c":4,"w":0}},"mix":{"MCQ":4,"MSQ":5,"Numerical":5},"notes":"Section 4 (two paragraph stems with two numerical questions each, +2) needs paragraph questions, which are not in the bank yet: a mock has 14 questions."}'),
 ('KCET', 2027, 'KCET (Maths)', 80, 60, 60, '{"types":{"MCQ":{"c":1,"w":0}},"mix":{"MCQ":60}}'),
 ('NDA', 2027, 'NDA Paper I (Maths)', 150, 120, 300, '{"types":{"MCQ":{"c":2.5,"w":0.83}},"mix":{"MCQ":120}}'),
 ('IAT', 2027, 'IAT (Maths)', 50, 15, 60, '{"types":{"MCQ":{"c":4,"w":1}},"mix":{"MCQ":15}}'),
 ('CUET', 2027, 'CUET (Maths)', 60, 50, 250, '{"types":{"MCQ":{"c":5,"w":1}},"mix":{"MCQ":50},"notes":"Slot length set to 60 minutes: change it here if the slot differs."}'),
 ('IIT JAM', 2027, 'IIT JAM Mathematics (MA)', 180, 60, 100, '{"types":{"MCQ":{"c":1,"w":0.33},"MSQ":{"c":2,"w":0},"Numerical":{"c":1,"w":0}},"sections":{"A1":{"c":1,"w":0.33},"A2":{"c":2,"w":0.67},"B":{"c":2,"w":0},"C1":{"c":1,"w":0},"C2":{"c":2,"w":0}},"mix":{"MCQ":30,"MSQ":10,"Numerical":20},"notes":"Section A MCQ (A1 1 mark, A2 2 marks, -1/3 of the marks for a wrong answer), Section B MSQ (no negative, no partial marks), Section C NAT (no negative)."}'),
 ('CUET-PG', 2027, 'CUET-PG Mathematics (SCQP19)', 90, 75, 300, '{"types":{"MCQ":{"c":4,"w":1}},"mix":{"MCQ":75}}'),
 ('CSIR-NET', 2027, 'CSIR-NET Mathematical Sciences (704)', 180, 120, 200, '{"types":{"MCQ":{"c":3,"w":0.75},"MSQ":{"c":4.75,"w":0}},"sections":{"A":{"c":2,"w":0.5,"max":15},"B":{"c":3,"w":0.75,"max":25},"C":{"c":4.75,"w":0,"max":20}},"mix":{"MCQ":40,"MSQ":20}}'),
 ('GATE', 2027, 'GATE Mathematics (MA)', 180, 65, 100, '{"types":{"MCQ":{"c":2,"w":0.67},"MSQ":{"c":2,"w":0},"Numerical":{"c":2,"w":0}},"mix":{"MCQ":32,"MSQ":14,"Numerical":19}}'),
 ('CBSE 12', 2027, 'CBSE Class 12 Maths (Code 041)', 180, 38, 80, '{"types":{"MCQ":{"c":1,"w":0}},"sections":{"A":{"c":1,"w":0},"B":{"c":2,"w":0},"C":{"c":3,"w":0},"D":{"c":5,"w":0},"E":{"c":4,"w":0}},"mix":{"A":20,"B":5,"C":6,"D":4,"E":3},"notes":"Sections B to E use the 8-choice Expand Options answer."}')
on conflict (exam, effective_year) do nothing;
-- CBSE Class 12: the paper has 38 questions and 80 marks, but a test is only its Section A (owner, 26 Dec 2026): see the update of this row further down.

create or replace function public.marking_schemes() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('exam', m.exam, 'effective_year', m.effective_year, 'label', m.label, 'duration_min', m.duration_min,
           'n_questions', m.n_questions, 'max_marks', m.max_marks, 'rules', m.rules) order by m.exam, m.effective_year desc), '[]'::json)
  from public.marking_schemes m where auth.uid() is not null
$$;

-- v1100. Official marking scheme of each PAST PAPER (by the paper's own year). A test made from a paper (tests.paper_key) is graded by
-- this scheme when the paper has a row here; otherwise by the marks stamped on its questions (the exam's latest scheme), as before.
-- Personal tests that are not a past paper use the latest marking_schemes row of their exam.
-- scheme has the same shape as marking_schemes.rules:
--   { "types":    { "MCQ": {"c": 3, "w": 1}, "MSQ": {"c": 4, "w": 2, "p": true}, "Numerical": {"c": 3, "w": 0} },
--     "sections": { "B": {"c": 2, "w": 0, "pp": true}, "4:Matching": {"c": 4, "w": 1} },   (optional: by question 'sec', or 'sec:type')
--     "duration_min": 180, "reading_min": 0, "notes": "..." }                               (optional)
--   c = marks for a correct answer, w = marks LOST for a wrong answer (positive number; MSQ: for a selection with any wrong option),
--   p = JEE Advanced partial marking (MSQ, no wrong option chosen: 1 mark per correct option chosen, all of them = c),
--   pp = CBSE step marking (an equal share of c for each correct option; any wrong option = 0).
--   max = (in "sections" only) how many questions of the section count: JEE Main 2021 to 2024, Section B, "attempt any 5 of the 10" = {"c": 4, "w": 1, "max": 5}.
--   CBSE papers (exam starting 'CBSE') never lose marks: w is always 0.
-- The owner adds or updates a paper's scheme with the paper upload, from the SQL Editor or as the admin:
--   select public.admin_set_paper_scheme('<paper key, as in papers/<key>.json>', 'JEE Advanced', 2019,
--     '{"types":{"MCQ":{"c":3,"w":1},"MSQ":{"c":4,"w":2,"p":true},"Numerical":{"c":3,"w":0}}}');
-- Attempts already graded keep their marks; tests taken afterwards use the new scheme.
create table if not exists public.paper_marking (
  paper_key  text primary key check (char_length(paper_key) between 1 and 200),
  exam       text not null,
  year       integer check (year between 1950 and 2100),
  scheme     jsonb not null check (jsonb_typeof(scheme) = 'object'),
  updated_at timestamptz not null default now()
);
alter table public.paper_marking enable row level security;
revoke all on public.paper_marking from anon, authenticated;

-- The marks rule ({c, w, p, pp}) of one question under a scheme: 'sec:type', then 'sec', then the type (Matching counts as MCQ).
create or replace function public.scheme_rule(p_rules jsonb, q jsonb, p_type text default null) returns jsonb
language sql immutable as $$
  -- a past paper's question carries its own section as "Section 1" / "Section I" / "Section A": the paper's row stores it as "1" / "I" / "A"
  select coalesce(p_rules -> 'sections' -> (x.s || ':' || x.t), p_rules -> 'sections' -> x.s,
                  p_rules -> 'types' -> (case when x.t = 'Matching' then 'MCQ' else x.t end))
    from (select coalesce(p_type, q ->> 'type', 'MCQ') as t, nullif(regexp_replace(coalesce(q ->> 'sec', ''), '^section\s*', '', 'i'), '') as s) x
$$;

create or replace function public.admin_set_paper_scheme(p_paper_key text, p_exam text, p_year integer, p_scheme jsonb) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only the admin can set a paper''s marking scheme'; end if;
  if nullif(trim(p_paper_key), '') is null or nullif(trim(p_exam), '') is null then raise exception 'Paper and exam are required'; end if;
  if p_scheme is null or jsonb_typeof(p_scheme) <> 'object' or not (p_scheme ? 'types' or p_scheme ? 'sections') then
    raise exception 'The scheme needs "types" (and/or "sections") with c and w for each question type';
  end if;
  insert into public.paper_marking (paper_key, exam, year, scheme) values (trim(p_paper_key), trim(p_exam), p_year, p_scheme)
  on conflict (paper_key) do update set exam = excluded.exam, year = excluded.year, scheme = excluded.scheme, updated_at = now();
  return json_build_object('ok', true, 'paper_key', trim(p_paper_key));
end $$;

-- The official scheme of one past paper (null when none is stored): for the test screen and reports.
create or replace function public.paper_scheme(p_paper_key text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('paper_key', m.paper_key, 'exam', m.exam, 'year', m.year, 'scheme', m.scheme, 'updated_at', m.updated_at)
    from public.paper_marking m where m.paper_key = p_paper_key and auth.uid() is not null
$$;

create or replace function public.create_personal_test(p_title text, p_duration_min integer, p_marks_correct numeric, p_marks_wrong numeric,
  p_questions jsonb, p_paper_key text, p_audience text default 'self', p_exam text default null, p_year integer default null) returns json
language plpgsql security definer set search_path = public as $$
declare me public.profiles; t public.tests; sc public.marking_schemes; qs jsonb := p_questions; dur integer := p_duration_min; mc numeric := p_marks_correct; mw numeric := p_marks_wrong; rd integer := 0;
        v_rules jsonb; v_pexam text;
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null then raise exception 'Please sign in again'; end if;
  if p_audience not in ('self', 'all') then raise exception 'Choose who the test is for'; end if;
  if p_audience = 'all' and not public.admin_of(me) then raise exception 'Only the admin can make a test for everyone'; end if;
  if nullif(trim(p_title), '') is null then raise exception 'The test needs a title'; end if;
  -- practice questions (Non-PYQs) are part of Premium: a Free account may only make tests of previous year questions (each question carries s = 'P' or 'N')
  if not (public.admin_of(me) or me.is_staff or public.plan_of(me) in ('premium', 'staff'))
     and p_questions is not null and jsonb_typeof(p_questions) = 'array'
     and exists (select 1 from jsonb_array_elements(p_questions) q where q ->> 's' = 'N') then
    raise exception 'Practice questions are part of Premium. A Free account can make tests of previous year questions.';
  end if;
  if p_questions is null or jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) not between 1 and 200 then raise exception 'A test needs 1 to 200 questions'; end if;   -- the tests table allows at most 200
  -- a past paper with its own official scheme (paper_marking) uses it; otherwise the exam's scheme (latest year unless one is named)
  if nullif(trim(p_paper_key), '') is not null then
    select pm.scheme, pm.exam into v_rules, v_pexam from public.paper_marking pm where pm.paper_key = trim(p_paper_key);
  end if;
  if p_exam is not null then
    select * into sc from public.marking_schemes where exam = p_exam and (p_year is null or effective_year = p_year) order by effective_year desc limit 1;
    if sc.exam is null and v_rules is null then raise exception 'Unknown exam'; end if;
  end if;
  v_rules := coalesce(v_rules, sc.rules);
  if v_rules is not null then
    -- the marking scheme is stamped on every question, so the marks cannot be changed from the browser
    select coalesce(jsonb_agg(case when x.mm is null then x.e else x.e || jsonb_build_object('m', jsonb_build_object('c', (x.mm ->> 'c')::numeric,
             'w', case when coalesce(v_pexam, p_exam, '') ilike 'CBSE%' then 0 else (x.mm ->> 'w')::numeric end,
             'p', coalesce((x.mm ->> 'p')::boolean, false), 'pp', coalesce((x.mm ->> 'pp')::boolean, false))
             || case when x.mm ? 'max' then jsonb_build_object('max', (x.mm ->> 'max')::integer) else '{}'::jsonb end) end order by x.o), '[]'::jsonb)
      into qs from (select e, o, case when e ? 'nk' and (e ->> 'nk')::boolean then '{"c": 0, "w": 0}'::jsonb else public.scheme_rule(v_rules, e) end as mm
                      from jsonb_array_elements(p_questions) with ordinality z(e, o)) x;
    dur := coalesce(p_duration_min, (v_rules ->> 'duration_min')::integer, sc.duration_min);
    rd := coalesce((v_rules ->> 'reading_min')::integer, (sc.rules ->> 'reading_min')::integer, 0);   -- CBSE: 5 minutes of reading time before the writing time
    mc := coalesce((v_rules -> 'types' -> 'MCQ' ->> 'c')::numeric, mc, 4); mw := coalesce((v_rules -> 'types' -> 'MCQ' ->> 'w')::numeric, mw, 0);
    if coalesce(v_pexam, p_exam, '') ilike 'CBSE%' then mw := 0; end if;
  end if;
  if dur is null or dur < 1 or dur > 600 then raise exception 'Choose a time between 1 and 600 minutes'; end if;
  insert into public.tests (owner_id, title, duration_min, marks_correct, marks_wrong, questions, audience, personal, paper_key, is_active, reading_min)
  values (me.id, left(trim(p_title), 200), dur, mc, coalesce(mw, 0), qs, p_audience, true,
          left(p_paper_key, 200), true, rd)
  returning * into t;
  return json_build_object('id', t.id, 'code', t.code);
end $$;

-- The Personal Tests & Results page: my own personal tests, tests I took by link, and tests the admin offers me.
create or replace function public.personal_overview() returns json
language plpgsql security definer set search_path = public as $$
declare me public.profiles;
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null then raise exception 'Please sign in again'; end if;
  perform public.sweep_attempts(me.id);
  return json_build_object(
    'mine', (select coalesce(json_agg(x order by x.created_at desc), '[]'::json) from (
        select t.id, t.code, t.title, t.audience, t.duration_min, t.n_questions, t.marks_correct, t.marks_wrong, t.paper_key, t.created_at, t.is_active,
               a.id as attempt_id, a.status as attempt_status, a.score, a.max_score, a.correct, a.wrong, a.skipped, a.time_taken_sec, a.submitted_at,
               (select count(*) from public.attempts z where z.test_id = t.id and z.status = 'submitted') as takers
          from public.tests t left join public.attempts a on a.test_id = t.id and a.user_id = me.id
         where t.owner_id = me.id and a.id is not null   -- a test that was never started is not listed
         order by t.created_at desc limit 300) x),
    'taken', (select coalesce(json_agg(x order by x.started_at desc), '[]'::json) from (
        select t.code, t.title, t.audience, t.duration_min, t.n_questions, a.id as attempt_id, a.status as attempt_status, a.score, a.max_score,
               a.correct, a.wrong, a.skipped, a.time_taken_sec, a.submitted_at, a.started_at, t.id as test_id
          from public.attempts a join public.tests t on t.id = a.test_id
         where a.user_id = me.id and t.owner_id <> me.id
         order by a.started_at desc limit 300) x),
    'offered', (select coalesce(json_agg(x order by x.created_at desc), '[]'::json) from (
        select t.code, t.title, t.audience, t.duration_min, t.n_questions, t.marks_correct, t.marks_wrong, t.created_at
          from public.tests t
         where t.is_active and t.owner_id <> me.id
           and t.audience = 'all'
           and not exists (select 1 from public.attempts a where a.test_id = t.id and a.user_id = me.id)
         order by t.created_at desc limit 100) x));
end $$;





-- -------------------------------------------------------------------------------------
-- 11b. Dashboard: bookmarks ("Mark as important") and each person's progress per question
-- -------------------------------------------------------------------------------------
create table if not exists public.bookmarks (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  qid        text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, qid)
);
alter table public.bookmarks enable row level security;
revoke all on public.bookmarks from anon, authenticated;
grant select on public.bookmarks to authenticated;
drop policy if exists bookmarks_own on public.bookmarks;
create policy bookmarks_own on public.bookmarks for select to authenticated using (user_id = auth.uid());

-- turn a bookmark on or off; returns true when it is now on
create or replace function public.toggle_bookmark(p_qid text) returns boolean
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Please sign in.'; end if;
  if p_qid is null or length(p_qid) > 60 then raise exception 'Question not found.'; end if;
  if exists (select 1 from public.bookmarks where user_id = me and qid = p_qid) then
    delete from public.bookmarks where user_id = me and qid = p_qid; return false;
  end if;
  insert into public.bookmarks (user_id, qid) values (me, p_qid);
  return true;
end $$;

-- everything the dashboard needs about this person: bookmarked question ids, and for each question ever answered in a
-- submitted test its best result ('c' correct, 'w' wrong, 's' skipped; correct beats wrong beats skipped)
-- Answers given while practising in the dashboard (tap an option / type a numerical answer): one row per person and question, the latest result.
create table if not exists public.practice_answers (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  qid        text not null check (char_length(qid) <= 80),
  correct    boolean not null,
  tries      integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, qid)
);
alter table public.practice_answers enable row level security;
revoke all on public.practice_answers from anon, authenticated;

create or replace function public.record_practice(p_qid text, p_correct boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please sign in'; end if;
  if p_qid is null or char_length(p_qid) > 80 then return; end if;
  insert into public.practice_answers (user_id, qid, correct) values (auth.uid(), p_qid, coalesce(p_correct, false))
  on conflict (user_id, qid) do update set correct = excluded.correct, tries = public.practice_answers.tries + 1, updated_at = now();
end $$;

-- Games (/games; owner's order, 27 Dec 2026): anybody may play without a login; a signed-in person's matches are kept here. One table for every game.
-- mode 'solo' = one player against the computer (points, won); 'teams' = two teams on one screen (only the result, in detail).
-- The points are worked out in the browser, so they are for the player's own record only: never use them for ranks, marks or prizes.
create table if not exists public.game_scores (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  key        uuid not null,
  game       text not null check (game ~ '^[a-z0-9-]{1,40}$'),
  mode       text not null check (mode in ('solo', 'teams')),
  points     integer not null default 0 check (points between 0 and 100000),
  won        boolean,
  detail     jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, key)
);
create index if not exists game_scores_user on public.game_scores (user_id, created_at desc);
alter table public.game_scores enable row level security;
revoke all on public.game_scores from anon, authenticated;

-- saves one match; the same key sent twice (a retry) is saved once; at most 200 matches a day
create or replace function public.save_game_score(p_key uuid, p_game text, p_mode text, p_points integer, p_won boolean, p_detail jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Please sign in.'; end if;
  if p_key is null or coalesce(p_game, '') !~ '^[a-z0-9-]{1,40}$' or coalesce(p_mode, '') not in ('solo', 'teams') or coalesce(p_points, 0) not between 0 and 100000
     or jsonb_typeof(coalesce(p_detail, '{}'::jsonb)) <> 'object' or length(coalesce(p_detail, '{}'::jsonb)::text) > 1500 then raise exception 'This score cannot be saved.'; end if;
  if (select count(*) from public.game_scores where user_id = me and created_at > now() - interval '1 day') >= 200 then raise exception 'Too many matches today.'; end if;
  insert into public.game_scores (user_id, key, game, mode, points, won, detail)
  values (me, p_key, p_game, p_mode, coalesce(p_points, 0), p_won, coalesce(p_detail, '{}'::jsonb)) on conflict (user_id, key) do nothing;
end $$;

-- the person's own record: of one game, or of all games together (p_game null)
create or replace function public.my_game_scores(p_game text default null) returns json
language sql stable security definer set search_path = public as $$
  with s as (select * from public.game_scores where user_id = auth.uid() and (p_game is null or game = p_game))
  select json_build_object('played', (select count(*) from s), 'won', (select count(*) from s where won), 'best', (select coalesce(max(points), 0) from s where mode = 'solo'),
    'last', coalesce((select json_agg(x) from (select game, mode, points, won, detail, created_at as at from s order by created_at desc limit 10) x), '[]'::json));
$$;

-- Dashboard numbers: a question is correct if it was right in a submitted test or when practising; wrong if answered wrong; 's' if it was only left blank in a test.
create or replace function public.dash_summary() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'bookmarks', coalesce((select json_agg(b.qid order by b.created_at desc) from public.bookmarks b where b.user_id = auth.uid()), '[]'::json),
    'results', coalesce((
      select json_object_agg(r.qid, r.st) from (
        select u.qid, case when bool_or(u.st = 'c') then 'c' when bool_or(u.st = 'w') then 'w' else 's' end as st
        from (
          select i.qid, case when i.status = 'correct' then 'c' when i.status = 'wrong' then 'w' else 's' end as st
            from public.attempt_items i join public.attempts a on a.id = i.attempt_id
             join public.tests t on t.id = a.test_id
           where a.user_id = auth.uid() and a.status = 'submitted'
             -- only once the answers are open (start + full time), like attempt_report: a test submitted early shows no bank ids and no right / wrong
             and now() >= a.started_at + make_interval(mins => coalesce(t.duration_min, 180) + t.reading_min)
          union all
          select p.qid, case when p.correct then 'c' else 'w' end from public.practice_answers p where p.user_id = auth.uid()) u
        group by u.qid) r), '{}'::json));
$$;

-- this person's submitted tests (newest first), each with the ids of its questions so the dashboard can show one chapter's history
create or replace function public.dash_tests() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.submitted_at desc), '[]'::json) from (
    select a.id as attempt_id, t.title, a.submitted_at, a.score, a.max_score, a.correct, a.wrong, a.skipped, a.time_taken_sec,
      -- the bank ids only once the answers are open (start + full time), like attempt_report
      case when now() >= a.started_at + make_interval(mins => coalesce(t.duration_min, 180) + t.reading_min)
           then coalesce((select json_agg(i.qid) from public.attempt_items i where i.attempt_id = a.id), '[]'::json) else '[]'::json end as qids
    from public.attempts a join public.tests t on t.id = a.test_id
    where a.user_id = auth.uid() and a.status = 'submitted'
    order by a.submitted_at desc limit 100) x;
$$;

-- -------------------------------------------------------------------------------------
-- 11i. Question cards: comments, own solutions (up to 3 images) and error reports (version 974)
--   Comments and solutions appear at once (no approval). A report goes only to the admin ("Attention"): nobody else can read it.
-- -------------------------------------------------------------------------------------
create table if not exists public.qb_comments (
  id         uuid primary key default gen_random_uuid(),
  qid        text not null check (char_length(qid) <= 80),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists qb_comments_qid on public.qb_comments (qid, created_at);
create table if not exists public.qb_solutions (
  id         uuid primary key default gen_random_uuid(),
  qid        text not null check (char_length(qid) <= 80),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  note       text check (note is null or char_length(note) <= 500),
  images     text[] not null check (array_length(images, 1) between 1 and 3),
  created_at timestamptz not null default now()
);
create index if not exists qb_solutions_qid on public.qb_solutions (qid, created_at);
create table if not exists public.qb_reports (
  id          uuid primary key default gen_random_uuid(),
  qid         text not null check (char_length(qid) <= 80),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  note        text not null check (char_length(note) between 5 and 1000),
  status      text not null default 'open' check (status in ('open', 'done')),
  created_at  timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists qb_reports_open on public.qb_reports (status, qid);
alter table public.qb_comments enable row level security;
alter table public.qb_solutions enable row level security;
alter table public.qb_reports enable row level security;
revoke all on public.qb_comments, public.qb_solutions, public.qb_reports from anon, authenticated;

-- "First name + initial": all that other people see of an author (the admin is marked)
create or replace function public.qb_author(p_uid uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'name', coalesce(nullif(concat_ws(' ', nullif(split_part(coalesce(p.full_name, ''), ' ', 1), ''),
      case when length(trim(regexp_replace(coalesce(p.full_name, ''), '^\S+\s*', ''))) > 0 then left(trim(regexp_replace(coalesce(p.full_name, ''), '^\S+\s*', '')), 1) || '.' end), ''), 'Member'),
    'role', case when public.admin_of(p) then 'Admin' end)
  from public.profiles p where p.id = p_uid
$$;

create or replace function public.my_bookmarks() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(b.qid order by b.created_at desc), '[]'::json) from public.bookmarks b where b.user_id = auth.uid()
$$;

-- other students' solutions and comments are part of Premium (owner's rule); a Free account sees only its own
create or replace function public.sees_others() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_plan() in ('premium', 'staff') or public.is_admin()
$$;
create or replace function public.qb_comments_for(p_qid text) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', c.id, 'body', c.body, 'at', c.created_at, 'author', public.qb_author(c.user_id), 'mine', c.user_id = auth.uid()) order by c.created_at), '[]'::json)
  from (select * from public.qb_comments where qid = p_qid and auth.uid() is not null and not public.in_test()
          and (user_id = auth.uid() or public.sees_others()) order by created_at desc limit 200) c   -- closed while a test is running (they can give answers away)
$$;
create or replace function public.add_qb_comment(p_qid text, p_body text) returns json
language plpgsql security definer set search_path = public as $$
declare me public.profiles; r public.qb_comments;
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null or (me.role is null and not me.is_staff) then raise exception 'Please finish your profile first'; end if;
  if nullif(trim(p_body), '') is null or char_length(p_body) > 1000 then raise exception 'Write a comment of up to 1000 characters'; end if;
  if (select count(*) from public.qb_comments where user_id = me.id and created_at > now() - interval '1 hour') >= 20 then raise exception 'Too many comments in an hour. Please wait a little.'; end if;
  insert into public.qb_comments (qid, user_id, body) values (left(p_qid, 80), me.id, trim(p_body)) returning * into r;
  return json_build_object('id', r.id, 'body', r.body, 'at', r.created_at, 'author', public.qb_author(me.id), 'mine', true);
end $$;
create or replace function public.delete_qb_comment(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from public.qb_comments where id = p_id and (user_id = auth.uid() or public.is_admin());
end $$;

create or replace function public.qb_solutions_for(p_qid text) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', c.id, 'note', c.note, 'images', c.images, 'at', c.created_at, 'author', public.qb_author(c.user_id), 'mine', c.user_id = auth.uid()) order by c.created_at desc), '[]'::json)
  from (select * from public.qb_solutions where qid = p_qid and auth.uid() is not null and not public.in_test()
          and (user_id = auth.uid() or public.sees_others()) order by created_at desc limit 50) c   -- closed while a test is running
$$;
create or replace function public.add_qb_solution(p_qid text, p_images text[], p_note text default null) returns json
language plpgsql security definer set search_path = public as $$
declare me public.profiles; r public.qb_solutions; img text;
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null or (me.role is null and not me.is_staff) then raise exception 'Please finish your profile first'; end if;
  if p_images is null or array_length(p_images, 1) is null or array_length(p_images, 1) > 2 then raise exception 'Add 1 or 2 images'; end if;
  perform pg_advisory_xact_lock(hashtext('qbsol|' || me.id::text || '|' || left(p_qid, 80)));   -- two saves at the same moment cannot both pass the 2-image check
  if (select coalesce(sum(cardinality(s2.images)), 0) from public.qb_solutions s2 where s2.user_id = me.id and s2.qid = left(p_qid, 80))
     + array_length(p_images, 1) > 2 then
    raise exception 'You can add at most 2 images for one question. Delete an earlier solution to add new images.';
  end if;
  foreach img in array p_images loop
    if img not like me.id::text || '/%' or img like '%..%' or char_length(img) > 200 then raise exception 'Invalid image'; end if;
    if exists (select 1 from public.qb_solutions s3 where img = any(s3.images)) then raise exception 'Invalid image'; end if;   -- one image, one solution
  end loop;
  if (select count(*) from public.qb_solutions where user_id = me.id and created_at > now() - interval '1 day') >= 15 then raise exception 'Too many solutions today. Please try again tomorrow.'; end if;
  insert into public.qb_solutions (qid, user_id, note, images) values (left(p_qid, 80), me.id, nullif(left(trim(coalesce(p_note, '')), 500), ''), p_images) returning * into r;
  return json_build_object('id', r.id, 'note', r.note, 'images', r.images, 'at', r.created_at, 'author', public.qb_author(me.id), 'mine', true);
end $$;
create or replace function public.delete_qb_solution(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare r public.qb_solutions;
begin
  select * into r from public.qb_solutions where id = p_id and (user_id = auth.uid() or public.is_admin());
  if r.id is null then return; end if;
  delete from public.qb_solutions where id = r.id;
  -- newer Supabase projects refuse direct deletes from storage tables: the solution is gone anyway, the page removes its own images through
  -- the storage API, and usol_cleanup removes what is left
  begin
    if to_regclass('storage.objects') is not null then delete from storage.objects where bucket_id = 'user-solutions' and name = any(r.images); end if;
  exception when others then null;
  end;
end $$;

-- a report about a question: any signed-in person; one open report per person per question (a new text replaces the old one)
create or replace function public.submit_qb_report(p_qid text, p_note text) returns json
language plpgsql security definer set search_path = public as $$
declare me public.profiles;
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null or (me.role is null and not me.is_staff) then raise exception 'Please finish your profile first'; end if;
  if char_length(trim(coalesce(p_note, ''))) < 5 or char_length(p_note) > 1000 then raise exception 'Describe the error in 5 to 1000 characters'; end if;
  if (select count(*) from public.qb_reports where user_id = me.id and created_at > now() - interval '1 day') >= 30 then raise exception 'Too many reports today. Thank you, please try again tomorrow.'; end if;
  delete from public.qb_reports where user_id = me.id and qid = left(p_qid, 80) and status = 'open';
  insert into public.qb_reports (qid, user_id, note) values (left(p_qid, 80), me.id, trim(p_note));
  return json_build_object('ok', true);
end $$;
create or replace function public.qb_reports_list() returns json
language sql stable security definer set search_path = public as $$
  select case when public.is_admin() then (select coalesce(json_agg(json_build_object('id', r.id, 'qid', r.qid, 'note', r.note, 'at', r.created_at, 'author', public.qb_author(r.user_id)) order by r.created_at), '[]'::json)
    from public.qb_reports r where r.status = 'open') else '[]'::json end
$$;
create or replace function public.qb_report_resolve(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'The Attention list is for the admin only'; end if;
  update public.qb_reports set status = 'done', resolved_at = now() where id = p_id;
end $$;

-- every upload is written down (a trigger on storage.objects), so deleting an image does not give the upload back
create table if not exists public.usol_log (user_id uuid not null, at timestamptz not null default now());
create index if not exists usol_log_user on public.usol_log (user_id, at);
alter table public.usol_log enable row level security;
revoke all on public.usol_log from anon, authenticated;
create or replace function public.usol_log_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.bucket_id = 'user-solutions' then
    insert into public.usol_log (user_id, at) values (coalesce(auth.uid(), nullif((storage.foldername(new.name))[1], '')::uuid), now());
    delete from public.usol_log where at < now() - interval '3 days';
  end if;
  return new;
exception when others then return new;   -- the log must never block an upload
end $$;
do $$
begin
  if to_regclass('storage.objects') is not null then
    begin
      execute 'drop trigger if exists usol_log_ins on storage.objects';
      execute 'create trigger usol_log_ins after insert on storage.objects for each row execute function public.usol_log_insert()';
    exception when others then raise notice 'usol_log trigger not created (%): the upload count falls back to the files that exist', sqlerrm;
    end;
  end if;
end $$;
-- how many images this person uploaded in the last 24 hours (the upload rule below allows 20 a day): the log, or the files if the log is not there
create or replace function public.usol_uploads_today() returns integer
language sql stable security definer set search_path = public, storage as $$
  select greatest(
    (select count(*) from storage.objects o
      where o.bucket_id = 'user-solutions' and (storage.foldername(o.name))[1] = auth.uid()::text and o.created_at > now() - interval '1 day'),
    (select count(*) from public.usol_log l where l.user_id = auth.uid() and l.at > now() - interval '1 day'))::integer
$$;
-- images uploaded but never attached to a solution (left behind): removed after a day
create or replace function public.usol_cleanup() returns integer
language plpgsql security definer set search_path = public, storage as $$
declare n integer := 0;
begin
  if to_regclass('storage.objects') is null then return 0; end if;
  delete from storage.objects o where o.bucket_id = 'user-solutions' and o.created_at < now() - interval '1 day'
     and not exists (select 1 from public.qb_solutions s where o.name = any(s.images));
  get diagnostics n = row_count;
  return n;
exception when others then return 0;
end $$;
do $$
begin
  if to_regnamespace('cron') is not null then
    begin perform cron.unschedule('avanti-usol-cleanup'); exception when others then null; end;
    begin perform cron.schedule('avanti-usol-cleanup', '17 3 * * *', 'select public.usol_cleanup()'); exception when others then null; end;
  end if;
end $$;

-- private storage for the images of own solutions: every signed-in account can look, each person writes only into their own folder
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      values ('user-solutions', 'user-solutions', false, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
      on conflict (id) do update set public = false, file_size_limit = 3145728, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
    execute 'drop policy if exists usol_read on storage.objects';
    execute $p$create policy usol_read on storage.objects for select to authenticated using (bucket_id = 'user-solutions' and not public.in_test() and ((storage.foldername(name))[1] = auth.uid()::text or public.sees_others()))$p$;
    execute 'drop policy if exists usol_insert on storage.objects';
    execute $p$create policy usol_insert on storage.objects for insert to authenticated
             with check (bucket_id = 'user-solutions' and (storage.foldername(name))[1] = auth.uid()::text and public.usol_uploads_today() < 20)$p$;
    execute 'drop policy if exists usol_delete on storage.objects';
    execute $p$create policy usol_delete on storage.objects for delete to authenticated
             using (bucket_id = 'user-solutions' and (storage.foldername(name))[1] = auth.uid()::text)$p$;
  end if;
end $$;

-- -------------------------------------------------------------------------------------
-- 11j. Emails and the admin's full student list (version 976)
--   Emails are queued here by the database itself (so a browser cannot forge one) and sent by the Edge Function send-emails.
--   ONLY three kinds (owner's order, 1 Jan 2027): welcome (account created), membership (Premium bought: the receipt) and
--   premium_ending (a PAID Premium ends in 7 days). The mail service allows 100 a day: the function stops before that and goes on the next day.
-- -------------------------------------------------------------------------------------
create table if not exists public.email_queue (
  id         bigserial primary key,
  user_id    uuid references public.profiles(id) on delete cascade,
  kind       text not null,
  payload    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  sent_at    timestamptz,
  attempts   integer not null default 0,
  error      text
);
alter table public.email_queue drop constraint if exists email_queue_kind_check;
alter table public.email_queue add constraint email_queue_kind_check
  check (kind in ('welcome', 'school_changed', 'school_approved', 'membership', 'premium_given', 'premium_ending'));
-- one reminder for one end date, also when two runs start together
create unique index if not exists email_queue_ending on public.email_queue (user_id, (payload ->> 'until')) where kind = 'premium_ending';
create index if not exists email_queue_open on public.email_queue (id) where sent_at is null;
create index if not exists email_queue_user on public.email_queue (user_id, kind);
alter table public.email_queue enable row level security;
revoke all on public.email_queue from anon, authenticated;

create or replace function public.profiles_email_events() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.email, '') <> '' then   -- Avanti ID and Telegram accounts have no email
    insert into public.email_queue (user_id, kind, payload) values (new.id, 'welcome', jsonb_build_object('trial_until', new.trial_until));
  end if;
  return new;
end $$;
-- mails of the kinds that are not sent any more
update public.email_queue set sent_at = now(), error = 'not sent any more (v1301)' where sent_at is null and kind not in ('welcome', 'membership', 'premium_ending');
drop trigger if exists profiles_email_events on public.profiles;
create trigger profiles_email_events after insert on public.profiles for each row execute function public.profiles_email_events();
-- Reminder 7 days before Premium ends: the Edge Function send-emails calls this at the start of every run (at least every 8 hours).
-- Only for a PAID Premium (never the free week, Avanti, staff or a plan given by the admin), and once per end date.
create or replace function public.queue_premium_reminders() returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  insert into public.email_queue (user_id, kind, payload)
    select p.id, 'premium_ending', jsonb_build_object('until', p.premium_until, 'price_paise', public.price_paise()) from public.profiles p
     where coalesce(p.email, '') <> '' and not p.is_staff and not p.is_avanti
       and p.premium_until > now() and p.premium_until <= now() + interval '7 days'
       and exists (select 1 from public.payments y where y.user_id = p.id and y.status = 'paid')
  on conflict do nothing;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.queue_premium_reminders() from public, anon, authenticated;
do $$ begin if exists (select 1 from pg_roles where rolname = 'service_role') then grant execute on function public.queue_premium_reminders() to service_role; end if; end $$;
-- Admin: everything about all learners, one list for each table of the page "All Users".
--   accounts, tests (every submitted attempt), practice, downloads, games, payments, avanti (the Avanti ID list)
create or replace function public.admin_rows(p_kind text) returns json
language plpgsql stable security definer set search_path = public as $$
declare res json;
begin
  if not public.is_admin() then raise exception 'Only the admin can see this'; end if;
  if p_kind = 'accounts' then
    select coalesce(json_agg(x order by x.registered_at desc), '[]'::json) into res from (
      select p.id, p.full_name, p.email, p.mobile, p.avanti_id, p.occupation, p.institute, p.class, public.plan_label(p) as plan,
             case public.plan_label(p) when 'premium' then p.premium_until when 'trial' then p.trial_until end as plan_until, p.premium_since,
             p.created_at as registered_at, p.last_seen, case when p.heard_from = 'Other' then coalesce('Other: ' || p.heard_other, 'Other') else p.heard_from end as heard_from,
             case when p.avanti_id is not null and p.email is null then 'Avanti ID' when p.telegram_id is not null then 'Telegram' else 'Google' end as login,
             coalesce(a.n, 0) as tests, a.avg_pct, a.last_at as last_test, coalesce(q.n, 0) as practice, coalesce(d.n, 0) as downloads, coalesce(g.n, 0) as games,
             coalesce(y.paid, 0) as paid, coalesce(c.n, 0) as asked
        from public.profiles p
        left join (select user_id, count(*) n, round(avg(100.0 * score / nullif(max_score, 0)), 1) avg_pct, max(submitted_at) last_at from public.attempts where status = 'submitted' group by 1) a on a.user_id = p.id
        left join (select user_id, count(*) n from public.practice_answers group by 1) q on q.user_id = p.id
        left join (select user_id, sum(files) n from public.downloads group by 1) d on d.user_id = p.id
        left join (select user_id, count(*) n from public.game_scores group by 1) g on g.user_id = p.id
        left join (select user_id, round(sum(amount_paise) / 100.0, 2) paid from public.payments where status = 'paid' group by 1) y on y.user_id = p.id
        left join (select user_id, count(*) n from public.care_threads group by 1) c on c.user_id = p.id) x;
  elsif p_kind = 'tests' then
    select coalesce(json_agg(x order by x.submitted_at desc), '[]'::json) into res from (
      select a.id, a.user_id, p.full_name, p.email, p.mobile, p.avanti_id, t.title, t.audience = 'all' as by_admin, a.score, a.max_score, round(100.0 * a.score / nullif(a.max_score, 0), 1) as pct,
             a.correct, a.wrong, a.skipped, a.time_taken_sec, a.submitted_at
        from public.attempts a join public.tests t on t.id = a.test_id join public.profiles p on p.id = a.user_id where a.status = 'submitted' order by a.submitted_at desc limit 20000) x;
  elsif p_kind = 'practice' then
    select coalesce(json_agg(x order by x.last_at desc), '[]'::json) into res from (
      select p.id as user_id, p.full_name, p.email, p.mobile, count(*) as questions, count(*) filter (where q.correct) as correct, sum(q.tries) as tries,
             round(100.0 * count(*) filter (where q.correct) / count(*), 1) as pct, max(q.updated_at) as last_at
        from public.practice_answers q join public.profiles p on p.id = q.user_id group by p.id) x;
  elsif p_kind = 'downloads' then
    select coalesce(json_agg(x order by x.day desc), '[]'::json) into res from (
      select d.user_id, p.full_name, p.email, p.mobile, d.day, d.kind, d.files, d.questions, d.np_questions from public.downloads d join public.profiles p on p.id = d.user_id order by d.day desc limit 20000) x;
  elsif p_kind = 'games' then
    select coalesce(json_agg(x order by x.created_at desc), '[]'::json) into res from (
      select g.user_id, p.full_name, p.email, p.mobile, g.game, g.mode, g.points, g.won, g.created_at from public.game_scores g join public.profiles p on p.id = g.user_id order by g.created_at desc limit 20000) x;
  elsif p_kind = 'payments' then
    select coalesce(json_agg(x order by x.created_at desc), '[]'::json) into res from (
      select y.user_id, p.full_name, p.email, p.mobile, round(y.amount_paise / 100.0, 2) as amount, y.status, y.payment_id, y.order_id, y.error, y.created_at, y.paid_at from public.payments y join public.profiles p on p.id = y.user_id) x;
  elsif p_kind = 'avanti' then
    select coalesce(json_agg(x order by x.created_at desc), '[]'::json) into res from (
      select l.avanti_id, l.full_name, l.dob, l.school as institute, l.class, l.source = 'avanti' as avanti, l.created_at, p.id as user_id, p.last_seen from public.student_allowlist l left join public.profiles p on p.avanti_id = l.avanti_id) x;
  else raise exception 'Unknown table'; end if;
  return res;
end $$;

-- Admin: add Avanti students ([{avanti_id, dob, full_name, institute, class}]). They sign in with the ID and the date of birth and have free Premium.
-- An ID that is already on the list is updated. A row with a problem is skipped and named; the others are saved.
create or replace function public.admin_add_avanti(p_rows jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare r jsonb; n integer := 0; bad jsonb := '[]'::jsonb; v_id text;
begin
  if not public.is_admin() then raise exception 'Only the admin can add Avanti students'; end if;
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) not between 1 and 1000 then raise exception 'Add 1 to 1000 students at a time'; end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    begin
      v_id := public.norm_avanti_id(r ->> 'avanti_id');
      if v_id is null or v_id !~ '^[A-Za-z0-9._/-]{3,40}$' then raise exception 'The Avanti ID can use letters, numbers, . _ / - (3 to 40)'; end if;
      perform public.allowlist_add(v_id, r ->> 'dob', left(r ->> 'full_name', 120), left(r ->> 'institute', 160), left(r ->> 'class', 20));
      n := n + 1;
    exception when others then bad := bad || jsonb_build_array(jsonb_build_object('avanti_id', r ->> 'avanti_id', 'error', sqlerrm));
    end;
  end loop;
  return json_build_object('saved', n, 'problems', bad);
end $$;

-- -------------------------------------------------------------------------------------
-- 11m. Downloads (version 1301). Every PDF / print / Word / PowerPoint file is counted for the admin's table, and practice
--   (Non-PYQ) questions have a limit: 50 different questions a day (India time) for each Premium account, the free week included;
--   Free accounts cannot export them; the admin has no limit. The same question in a second file of the same day is not counted again.
-- -------------------------------------------------------------------------------------
create table if not exists public.downloads (
  user_id      uuid not null references public.profiles(id) on delete cascade,
  day          date not null,
  kind         text not null check (char_length(kind) <= 20),
  files        integer not null default 0,
  questions    integer not null default 0,
  np_questions integer not null default 0,
  primary key (user_id, day, kind)
);
create table if not exists public.np_exports (
  user_id uuid not null references public.profiles(id) on delete cascade,
  day     date not null,
  qid     text not null check (char_length(qid) <= 80),
  primary key (user_id, day, qid)
);
alter table public.downloads enable row level security;
alter table public.np_exports enable row level security;
revoke all on public.downloads, public.np_exports from anon, authenticated;

create or replace function public.np_pdf_left() returns integer
language sql stable security definer set search_path = public as $$
  select case when public.is_admin() then 1000000 when not public.has_premium() then 0
    else greatest(50 - (select count(*)::integer from public.np_exports e where e.user_id = auth.uid() and e.day = (now() at time zone 'Asia/Kolkata')::date), 0) end
$$;

-- p_np: ids of the practice questions in the file; p_pyq: how many past-paper questions; p_kind: pdf, print, docx, pptx, handout.
-- Answers {ok, left, limit} ; when ok is false nothing was counted and the website does not make the file.
create or replace function public.claim_download(p_np text[], p_pyq integer, p_kind text) returns json
language plpgsql security definer set search_path = public as $$
declare v_day date := (now() at time zone 'Asia/Kolkata')::date; v_ids text[]; v_new integer; v_left integer; v_ad boolean := public.is_admin();
begin
  if auth.uid() is null then raise exception 'Please sign in again'; end if;
  if coalesce(cardinality(p_np), 0) > 5000 then raise exception 'Too many questions in one file'; end if;
  select coalesce(array_agg(distinct x), '{}') into v_ids from unnest(coalesce(p_np, '{}')) x where x is not null and char_length(x) <= 80;
  if cardinality(v_ids) > 0 and not v_ad then
    if not public.has_premium() then return json_build_object('ok', false, 'reason', 'premium', 'left', 0, 'limit', 50); end if;
    perform pg_advisory_xact_lock(hashtext('np:' || auth.uid()::text));   -- two files at the same moment cannot pass the limit together
    v_left := public.np_pdf_left();
    select count(*) into v_new from unnest(v_ids) x where not exists (select 1 from public.np_exports e where e.user_id = auth.uid() and e.day = v_day and e.qid = x);
    if v_new > v_left then return json_build_object('ok', false, 'reason', 'limit', 'left', v_left, 'limit', 50, 'need', v_new); end if;
    insert into public.np_exports (user_id, day, qid) select auth.uid(), v_day, x from unnest(v_ids) x on conflict do nothing;
    delete from public.np_exports where user_id = auth.uid() and day < v_day - 7;
  end if;
  insert into public.downloads as d (user_id, day, kind, files, questions, np_questions)
  values (auth.uid(), v_day, left(coalesce(p_kind, 'pdf'), 20), 1, least(greatest(coalesce(p_pyq, 0), 0), 5000) + cardinality(v_ids), cardinality(v_ids))
  on conflict (user_id, day, kind) do update set files = d.files + 1, questions = d.questions + excluded.questions, np_questions = d.np_questions + excluded.np_questions;
  return json_build_object('ok', true, 'left', public.np_pdf_left(), 'limit', 50);
end $$;

-- -------------------------------------------------------------------------------------
-- 11n. "I am with you" (version 1301): mentorship, guidance and support. A learner writes, the admin answers in the same conversation.
--   Only the learner and the admin can read a conversation. A new conversation is one question; replies inside it are never counted.
--   A Free account has 3 questions; Premium, the free week, Avanti and staff ask without limit (and use up none of the three).
--   SAFETY: a conversation about feeling low, or with words of hopelessness or self-harm, is NEVER stopped and never counted,
--   and stands first in the admin's list ("needs care"). The word check can miss things: the page always shows the helplines.
-- -------------------------------------------------------------------------------------
create table if not exists public.care_threads (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  topic      text not null check (topic in ('studies', 'stress', 'low', 'family', 'career', 'other')),
  care       boolean not null default false,
  created_at timestamptz not null default now(),
  last_at    timestamptz not null default now(),
  last_from  text not null default 'learner' check (last_from in ('learner', 'admin', 'closed')),
  seen_at    timestamptz
);
create table if not exists public.care_messages (
  id         bigserial primary key,
  thread_id  uuid not null references public.care_threads(id) on delete cascade,
  from_admin boolean not null default false,
  body       text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists care_threads_user on public.care_threads (user_id, last_at desc);
create index if not exists care_messages_thread on public.care_messages (thread_id, id);
alter table public.care_threads enable row level security;
alter table public.care_messages enable row level security;
revoke all on public.care_threads, public.care_messages from anon, authenticated;   -- only through the functions below

-- Guests (owner's order, 2 Jan 2027): a visitor without an account writes once in a pop-up and leaves a mail address or a mobile number; the admin answers there.
create table if not exists public.care_guests (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 80),
  email      text check (char_length(email) <= 120),
  mobile     text check (char_length(mobile) <= 20),
  topic      text not null check (topic in ('studies', 'stress', 'low', 'family', 'career', 'other')),
  body       text not null check (char_length(body) between 1 and 5000),
  care       boolean not null default false,
  last_from  text not null default 'learner' check (last_from in ('learner', 'admin', 'closed')),
  net        text,   -- a fingerprint of the network, only for the limit; emptied after a day
  created_at timestamptz not null default now()
);
create index if not exists care_guests_time on public.care_guests (created_at desc);
alter table public.care_guests enable row level security;
revoke all on public.care_guests from anon, authenticated;

-- English, Hindi and Hinglish words of hopelessness or self-harm. Wide on purpose: a false alarm only shows the helplines.
-- The same list is in care.js (to show the helplines at once): change both together.
create or replace function public.care_words(p text) returns boolean
language sql immutable as $$
  select lower(regexp_replace(translate(coalesce(p, ''), '’‘', ''''''), '\s+', ' ', 'g')) ~
    '(suicid|sucid|kill (my ?self|me)|end (my|this) life|ending (my life|it all)|end it all|take my (own )?life|want to die|wanna die|wish i (was|were) dead|better off dead|no reason to live|don''?t want to (live|be alive|wake up)|not want to live|can''?t go on|cannot go on|self.?harm|hurt(ing)? my ?self|harm(ing)? my ?self|cut(ting)? my ?self|overdose|hopeless|worthless|no hope|hate my ?(self|life)|give up on (life|everything)|depress|no one (cares|loves me)|nobody (cares|loves me)|abus(e|ed|ing)|molest|\mrape|mar ?(na|jana|jaana|jau|jaun|jaaun|jaunga|jaungi) ?(chaht|hai|hoon|hu|$)|\mmarna|mar jaun|mar jau|jeena nahi|jina nahi|jeene ka (man|mann)|jine ka (man|mann)|zindagi (khatam|se thak|se pareshan)|jaan de|khudkushi|khudkhushi|atmahatya|aatmahatya|आत्महत्या|खुदकुशी|ख़ुदकुशी|मरना|मर जा|जीना नहीं|जीने का मन|जान दे|ज़िंदगी खत्म|जिंदगी खत्म|निराश|डिप्रेशन)'
$$;

create or replace function public.care_home() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('unlimited', public.has_premium(), 'free_left', greatest(3 - p.care_used, 0),
    'threads', (select coalesce(json_agg(json_build_object('id', c.id, 'topic', c.topic, 'created_at', c.created_at, 'last_at', c.last_at,
        'answered', exists (select 1 from public.care_messages m where m.thread_id = c.id and m.from_admin),
        'unread', c.last_from = 'admin' and (c.seen_at is null or c.seen_at < c.last_at),
        'first', (select left(m.body, 160) from public.care_messages m where m.thread_id = c.id order by m.id limit 1)) order by c.last_at desc), '[]'::json)
      from public.care_threads c where c.user_id = p.id))
  from public.profiles p where p.id = auth.uid()
$$;

create or replace function public.care_start(p_topic text, p_body text) returns json
language plpgsql security definer set search_path = public as $$
declare me public.profiles; v_body text := trim(coalesce(p_body, '')); v_care boolean; v_id uuid;
begin
  select * into me from public.profiles where id = auth.uid() for update;
  if me.id is null then raise exception 'Please sign in again'; end if;
  if v_body = '' then raise exception 'Please write something first.'; end if;
  if char_length(v_body) > 5000 then raise exception 'This is a little too long. Please send it in two messages.'; end if;
  if p_topic not in ('studies', 'stress', 'low', 'family', 'career', 'other') then raise exception 'Please choose a topic'; end if;
  v_care := p_topic = 'low' or public.care_words(v_body);
  if not v_care then
    if public.plan_of(me) = 'free' then
      if me.care_used >= 3 then return json_build_object('ok', false, 'reason', 'premium'); end if;
      update public.profiles set care_used = care_used + 1 where id = me.id;
    end if;
    if (select count(*) from public.care_threads where user_id = me.id and created_at > now() - interval '1 day') >= 20 then
      return json_build_object('ok', false, 'reason', 'many');
    end if;
  end if;
  insert into public.care_threads (user_id, topic, care) values (me.id, p_topic, v_care) returning id into v_id;
  insert into public.care_messages (thread_id, body) values (v_id, v_body);
  return json_build_object('ok', true, 'id', v_id, 'care', v_care);
end $$;

-- A guest's message. Limits: 30 an hour from one network (a school shares one address), 400 a day in all; words of distress pass both (only 2,000 a day in all stop everything).
create or replace function public.care_guest(p_name text, p_email text, p_mobile text, p_topic text, p_body text) returns json
language plpgsql security definer set search_path = public as $$
declare v_body text := trim(coalesce(p_body, '')); v_name text := trim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')); v_mail text := nullif(lower(trim(coalesce(p_email, ''))), '');
        v_mob text := regexp_replace(coalesce(p_mobile, ''), '\D', '', 'g'); v_care boolean; v_net text; v_day integer;
begin
  if v_name = '' then raise exception 'Please write your name.'; end if;
  if v_body = '' then raise exception 'Please write something first.'; end if;
  if char_length(v_body) > 5000 then raise exception 'This is a little too long. Please make it shorter.'; end if;
  if p_topic is null or p_topic not in ('studies', 'stress', 'low', 'family', 'career', 'other') then raise exception 'Please choose a topic'; end if;
  if v_mail is not null and (char_length(v_mail) > 120 or v_mail !~ '^[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}$') then raise exception 'Please check your mail address.'; end if;
  v_mob := regexp_replace(v_mob, '^(0|91)(?=[6-9]\d{9}$)', '');
  if v_mob <> '' and v_mob !~ '^[6-9]\d{9}$' then raise exception 'Please check your mobile number: 10 digits.'; end if;
  if v_mail is null and v_mob = '' then raise exception 'Please give your mail address or your mobile number, so that the answer finds you.'; end if;
  v_care := p_topic = 'low' or public.care_words(v_body);
  v_net := md5('care' || coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'cf-connecting-ip', split_part(coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ''), ',', 1)));
  update public.care_guests set net = null where net is not null and created_at < now() - interval '1 day';
  select count(*) into v_day from public.care_guests where created_at > now() - interval '1 day';
  if v_day >= 2000 or (not v_care and (v_day >= 400 or (select count(*) from public.care_guests where net = v_net and created_at > now() - interval '1 hour') >= 30)) then
    return json_build_object('ok', false, 'reason', 'many', 'care', v_care);
  end if;
  insert into public.care_guests (name, email, mobile, topic, body, care, net)
  values (left(v_name, 80), v_mail, case when v_mob <> '' then '+91' || v_mob end, p_topic, v_body, v_care, v_net);
  return json_build_object('ok', true, 'care', v_care);
end $$;

create or replace function public.care_thread(p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare c public.care_threads; p public.profiles; g public.care_guests; v_ad boolean := public.is_admin();
begin
  if v_ad then
    select * into g from public.care_guests where id = p_id;
    if g.id is not null then
      return json_build_object('id', g.id, 'topic', g.topic, 'guest', true, 'mine', false, 'last_from', g.last_from, 'created_at', g.created_at, 'care', g.care, 'name', g.name, 'email', g.email, 'mobile', g.mobile,
        'plan', 'Guest', 'messages', json_build_array(json_build_object('from_admin', false, 'body', g.body, 'at', g.created_at)));
    end if;
  end if;
  select * into c from public.care_threads where id = p_id;
  if c.id is null or not (c.user_id = auth.uid() or v_ad) then raise exception 'This conversation was not found.'; end if;
  if c.user_id = auth.uid() then update public.care_threads set seen_at = now() where id = c.id; end if;
  select * into p from public.profiles where id = c.user_id;
  return json_build_object('id', c.id, 'topic', c.topic, 'mine', c.user_id = auth.uid(), 'last_from', c.last_from, 'created_at', c.created_at,
    'care', case when v_ad then c.care end, 'name', case when v_ad then p.full_name end, 'email', case when v_ad then p.email end, 'mobile', case when v_ad then p.mobile end,
    'plan', case when v_ad then public.plan_label(p) end,
    'messages', (select coalesce(json_agg(json_build_object('from_admin', m.from_admin, 'body', m.body, 'at', m.created_at) order by m.id), '[]'::json) from public.care_messages m where m.thread_id = c.id));
end $$;

create or replace function public.care_reply(p_id uuid, p_body text) returns json
language plpgsql security definer set search_path = public as $$
declare c public.care_threads; v_body text := trim(coalesce(p_body, '')); v_mine boolean; v_care boolean;
begin
  select * into c from public.care_threads where id = p_id for update;
  v_mine := c.user_id = auth.uid();
  if c.id is null or not (v_mine or public.is_admin()) then raise exception 'This conversation was not found.'; end if;
  if v_body = '' then raise exception 'Please write something first.'; end if;
  if char_length(v_body) > 5000 then raise exception 'This is a little too long. Please send it in two messages.'; end if;
  v_care := v_mine and public.care_words(v_body);
  if v_mine and not v_care and not c.care and (select count(*) from public.care_messages m where m.thread_id = c.id and not m.from_admin and m.created_at > now() - interval '1 day') >= 100 then
    return json_build_object('ok', false, 'reason', 'many');
  end if;
  insert into public.care_messages (thread_id, from_admin, body) values (c.id, not v_mine, v_body);
  update public.care_threads set last_at = clock_timestamp(), last_from = case when v_mine then 'learner' else 'admin' end, care = care or v_care,
         seen_at = case when v_mine then clock_timestamp() else seen_at end where id = c.id;
  return json_build_object('ok', true, 'care', v_care);
end $$;

-- A learner deletes an own conversation (for both sides, at once).
create or replace function public.care_delete(p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
begin
  delete from public.care_threads where id = p_id and user_id = auth.uid();
  if not found then raise exception 'This conversation was not found.'; end if;
  return json_build_object('ok', true);
end $$;

create or replace function public.admin_care_list() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only the admin can see this'; end if;
  return (select coalesce(json_agg(json_build_object('id', c.id, 'topic', c.topic, 'care', c.care, 'guest', c.guest, 'state', case c.last_from when 'learner' then 'new' when 'admin' then 'answered' else 'closed' end,
      'name', c.name, 'email', c.email, 'mobile', c.mobile, 'plan', c.plan, 'created_at', c.created_at, 'last_at', c.last_at,
      'messages', c.n, 'last', c.last)
      order by (c.care and c.last_from = 'learner') desc, (c.last_from = 'learner') desc, c.last_at desc), '[]'::json)
    from (select t.id, t.topic, t.care, false as guest, t.last_from, p.full_name as name, p.email, p.mobile, public.plan_label(p) as plan, t.created_at, t.last_at,
                 (select count(*) from public.care_messages m where m.thread_id = t.id) as n, (select left(m.body, 200) from public.care_messages m where m.thread_id = t.id order by m.id desc limit 1) as last
            from public.care_threads t join public.profiles p on p.id = t.user_id
          union all
          select g.id, g.topic, g.care, true, g.last_from, g.name, g.email, g.mobile, 'Guest', g.created_at, g.created_at, 1, left(g.body, 200) from public.care_guests g) c);
end $$;

-- Admin: 'closed' (no answer needed), 'care' / 'nocare' (the mark "needs care"); for a guest also 'answered' (by mail or phone) and 'delete'.
create or replace function public.admin_care_mark(p_id uuid, p_mark text) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only the admin can do this'; end if;
  update public.care_threads set last_from = case when p_mark = 'closed' then 'closed' else last_from end,
         care = case p_mark when 'care' then true when 'nocare' then false else care end where id = p_id;
  if p_mark = 'delete' then delete from public.care_guests where id = p_id; return json_build_object('ok', true); end if;
  update public.care_guests set last_from = case p_mark when 'closed' then 'closed' when 'answered' then 'admin' else last_from end,
         care = case p_mark when 'care' then true when 'nocare' then false else care end where id = p_id;
  return json_build_object('ok', true);
end $$;

-- Functions of the time with teachers, students and schools (before version 1301)
do $$
declare r record;
begin
  for r in select p.oid::regprocedure as f from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in (
    'set_my_role', 'update_my_profile', 'approved_school', 'can_create_tests', 'is_premium_teacher', 'test_for_school', 'list_available_tests', 'is_not_working', 'is_no_school',
    'list_schools', 'admin_schools', 'admin_rename_school', 'admin_delete_school', 'save_student', 'teacher_add_student', 'teacher_add_students', 'teacher_update_student',
    'school_students', 'student_attempts', 'admin_teachers', 'admin_update_teacher', 'admin_set_account', 'admin_add_teacher', 'admin_teacher_invites', 'admin_cancel_teacher_invite',
    'school_teachers', 'admin_set_teacher_school', 'admin_pending_students', 'request_school_change', 'admin_school_requests', 'admin_school_request', 'my_rank', 'link_ranking',
    'school_people', 'request_role_change', 'my_role_request', 'admin_role_requests', 'admin_role_request', 'admin_all_students', 'claim_pdf_quota') loop
    execute 'drop function ' || r.f;
  end loop;
  for r in select p.oid::regprocedure as f from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'admin_set_plan' and p.pronargs = 4 loop
    execute 'drop function ' || r.f;
  end loop;
end $$;
drop table if exists public.pdf_usage;

-- -------------------------------------------------------------------------------------
-- 11k. Devices (version 1038): an account may be signed in on ONE computer, ONE phone and ONE tablet at the same time.
--   Every login has its own session id inside the access token (claim session_id). claim_session(device) records it for that kind of
--   device; the login it replaces is remembered in revoked_sessions and can never claim again (that browser must sign in anew).
--   session_ok() says whether this token is still an active login, and content_allowed() refuses every private file otherwise.
-- -------------------------------------------------------------------------------------
create table if not exists public.active_sessions (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  session_id uuid not null,
  device     text,
  claimed_at timestamptz not null default now()
);
-- one row per account and kind of device (the old table had one row per account)
alter table public.active_sessions add column if not exists kind text not null default 'pc';
do $$
begin
  if exists (select 1 from pg_constraint where conname = 'active_sessions_pkey' and conrelid = 'public.active_sessions'::regclass
               and array_length(conkey, 1) = 1) then
    alter table public.active_sessions drop constraint active_sessions_pkey;
    alter table public.active_sessions add primary key (user_id, kind);
  end if;
end $$;
alter table public.active_sessions drop constraint if exists active_sessions_kind_check;
alter table public.active_sessions add constraint active_sessions_kind_check check (kind in ('pc', 'mobile', 'tab'));
alter table public.active_sessions enable row level security;
revoke all on public.active_sessions from anon, authenticated;

create table if not exists public.revoked_sessions (
  session_id uuid primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  revoked_at timestamptz not null default now()
);
create index if not exists revoked_sessions_at on public.revoked_sessions (revoked_at);
alter table public.revoked_sessions enable row level security;
revoke all on public.revoked_sessions from anon, authenticated;

create or replace function public.jwt_session() returns uuid
language plpgsql stable as $$
begin
  return nullif(auth.jwt() ->> 'session_id', '')::uuid;
exception when others then
  return null;
end $$;

create or replace function public.claim_session(p_device text default null) returns json
language plpgsql security definer set search_path = public as $$
declare sid uuid := public.jwt_session(); k text := lower(coalesce(p_device, '')); old uuid;
begin
  if auth.uid() is null then raise exception 'Please sign in'; end if;
  if sid is null or public.is_admin() then return json_build_object('ok', true, 'tracked', false); end if;   -- the admin may be signed in on many devices
  if k not in ('pc', 'mobile', 'tab') then k := case when k ~ '(ipad|tablet)' then 'tab' when k ~ '(mobi|iphone|android)' then 'mobile' else 'pc' end; end if;
  if exists (select 1 from public.revoked_sessions where session_id = sid) then
    return json_build_object('ok', false, 'reason', 'signed_out');   -- a newer login on the same kind of device replaced this one
  end if;
  perform pg_advisory_xact_lock(hashtext('devices:' || auth.uid()::text));
  delete from public.active_sessions where user_id = auth.uid() and session_id = sid and kind <> k;   -- the same login moved to another kind
  select session_id into old from public.active_sessions where user_id = auth.uid() and kind = k;
  if old is not null and old <> sid then
    insert into public.revoked_sessions (session_id, user_id) values (old, auth.uid()) on conflict do nothing;
    delete from auth.sessions where id = old and user_id = auth.uid();   -- its refresh token dies too: a copied login can never come back (also after the 60-day purge below)
  end if;
  insert into public.active_sessions (user_id, kind, session_id, device) values (auth.uid(), k, sid, k)
  on conflict (user_id, kind) do update set session_id = excluded.session_id, device = excluded.device, claimed_at = now();
  delete from public.revoked_sessions where revoked_at < now() - interval '60 days';
  return json_build_object('ok', true, 'tracked', true, 'kind', k);
end $$;

-- true when this login was replaced on its device kind (claim_session) and so revoked; logins without a session id (old tokens) are never revoked here
create or replace function public.session_revoked() returns boolean
language sql stable security definer set search_path = public as $$
  select public.jwt_session() is not null and exists (select 1 from public.revoked_sessions r where r.session_id = public.jwt_session())
$$;

create or replace function public.session_ok() returns boolean
language sql stable security definer set search_path = public as $$
  select case when public.jwt_session() is null or auth.uid() is null or public.is_admin() then true
              when exists (select 1 from public.revoked_sessions r where r.session_id = public.jwt_session()) then false
              -- a login that never claimed its place (claim_session) gets no private files: the device limit cannot be skipped by not asking
              else exists (select 1 from public.active_sessions a where a.user_id = auth.uid() and a.session_id = public.jwt_session()) end
$$;

-- -------------------------------------------------------------------------------------
-- 11l. Admin: Avanti IDs blocked from Student ID sign-in (too many wrong dates of birth), and unblocking them
-- -------------------------------------------------------------------------------------
create or replace function public.admin_locked_avanti() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only Avanti admins can see this'; end if;
  return (select coalesce(json_agg(json_build_object('avanti_id', x.avanti_id, 'full_name', a.full_name, 'school', a.school,
            'fails_15m', x.f15, 'fails_24h', x.f24, 'last_try', x.last_at) order by x.last_at desc), '[]'::json)
     from (select l.avanti_id, count(*) filter (where l.at > now() - interval '15 minutes') as f15, count(*) as f24, max(l.at) as last_at
             from public.login_attempts l where not l.ok and l.avanti_id is not null and l.at > now() - interval '24 hours' group by l.avanti_id) x
     left join public.student_allowlist a on a.avanti_id = x.avanti_id
    where x.f15 >= 5 or x.f24 >= 10);
end $$;

create or replace function public.admin_unlock_avanti(p_id text) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only Avanti admins can unblock IDs'; end if;
  delete from public.login_attempts where avanti_id = public.norm_avanti_id(p_id) and not ok;
  update public.student_allowlist set failed_attempts = 0, locked_until = null where avanti_id = public.norm_avanti_id(p_id);
  return json_build_object('ok', true);
end $$;

-- -------------------------------------------------------------------------------------
-- 12. Who may call which function
-- -------------------------------------------------------------------------------------
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.ping(), public.support_contact(), public.care_guest(text, text, text, text, text) to anon, authenticated;
grant execute on function public.plan_of(public.profiles), public.plan_label(public.profiles), public.my_plan(), public.is_staff(), public.has_premium(), public.is_admin(),
  public.price_paise(), public.my_profile(), public.save_my_profile(jsonb), public.set_my_mobile(text),
  public.admin_tests(), public.test_info(text), public.start_attempt(text), public.save_attempt(uuid, jsonb, integer), public.submit_attempt(uuid, jsonb, integer), public.skip_reading(uuid),
  public.create_personal_test(text, integer, numeric, numeric, jsonb, text, text, text, integer), public.marking_schemes(), public.paper_scheme(text), public.admin_set_paper_scheme(text, text, integer, jsonb), public.personal_overview(),
  public.toggle_bookmark(text), public.dash_summary(), public.dash_tests(), public.my_bookmarks(),
  public.qb_comments_for(text), public.add_qb_comment(text, text), public.delete_qb_comment(uuid),
  public.qb_solutions_for(text), public.add_qb_solution(text, text[], text), public.delete_qb_solution(uuid),
  public.submit_qb_report(text, text), public.qb_reports_list(), public.qb_report_resolve(uuid), public.qb_flags_list(), public.qb_flag_set(text, text, jsonb),
  public.my_attempts(), public.my_tests(), public.attempt_report(uuid), public.test_results(uuid), public.new_test_code(),
  public.save_game_score(uuid, text, text, integer, boolean, jsonb), public.my_game_scores(text), public.record_practice(text, boolean),
  public.claim_session(text), public.session_ok(), public.content_allowed(text), public.in_test(), public.sees_others(), public.usol_uploads_today(), public.menu_counts(),
  public.claim_download(text[], integer, text), public.np_pdf_left(),
  public.admin_locked_avanti(), public.admin_unlock_avanti(text), public.admin_set_plan(uuid, text, date), public.admin_rows(text), public.admin_add_avanti(jsonb), public.learner_attempts(uuid),
  public.care_home(), public.care_start(text, text), public.care_thread(uuid), public.care_reply(uuid, text), public.care_delete(uuid), public.admin_care_list(), public.admin_care_mark(uuid, text)
  to authenticated;
-- server only (Edge Functions use the service role)
grant execute on function public.avanti_verify(text, text, text), public.grant_premium(text, text, integer),
  public.mark_payment_failed(text, text, text) to service_role;
-- allowlist_add / allowlist_load_import / grade_attempt / save_student / sync_student_profile / link_student_account:
-- only from the SQL Editor or from other functions.


-- JEE Advanced 2026 pattern (the only one used, also for older papers): Section 1 single correct (+3/-1), Section 2 one or more correct (+4/-1, partial marks),
-- Section 3 numerical (+4/0), Section 4 Para questions (two paragraphs of two questions each, +2/0). 18 questions, 60 marks.
-- Paper 1: Sections 1 to 4 = MCQ, MSQ, Numerical, Matching (4 each, 16 questions). Paper 2: MCQ 4, MSQ 5, Numerical 5, Section 4 Para questions 4 (18).
-- A paragraph question starts with "Para:". The marks of a section can also be set for one type with the key "<section>:<type>". Safe to run again.
update public.marking_schemes set n_questions = 18, max_marks = 60,
  rules = '{"types":{"MCQ":{"c":3,"w":1},"MSQ":{"c":4,"w":1,"p":true},"Numerical":{"c":4,"w":0}},"sections":{"4":{"c":2,"w":0},"4:Matching":{"c":4,"w":1}},"mix":{"MCQ":4,"MSQ":5,"Numerical":5,"Comprehension":4},"notes":"Paper 1: Section 4 is matching (+4/-1). Paper 2: Section 4 is 2 Para questions with 2 parts each (+2, no negative marking)."}'::jsonb
 where exam = 'JEE Advanced';

-- CBSE Class 12 Mathematics (owner, 26 Dec 2026): a test is Section A of the paper only: 20 MCQs, 1 mark each, 30 minutes, no negative marking.
-- Sections B to E are written answers and are never part of a test. The rows of paper_marking keep the marks of the sections for the printed paper,
-- with "duration_min": 30 and "reading_min": 0 for the test. (Tests made before this date keep the marks stamped on them.) Safe to run again.
update public.marking_schemes set duration_min = 30, n_questions = 20, max_marks = 20,
  rules = '{"types":{"MCQ":{"c":1,"w":0}},"sections":{"A":{"c":1,"w":0}},"reading_min":0,"mix":{"A":20},"notes":"Section A of the board paper: 20 MCQs. Sections B to E are written answers and are not part of a test."}'::jsonb
 where exam = 'CBSE 12';
