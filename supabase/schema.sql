-- v2 schema: apply-and-match model (replaces instant slot booking).
-- Run this in the Supabase SQL editor. Safe to run on the existing project —
-- drops the old instant-booking tables (tutor_slots, bookings) and adds the
-- new applications/sessions tables plus curriculum/auth columns on tutors.

drop table if exists bookings;
drop table if exists tutor_slots;

create table if not exists tutors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  bio text not null default '',
  subjects text[] not null default '{}',
  hourly_rate_cents integer not null,
  photo_url text,
  meeting_link text not null default '',
  created_at timestamptz not null default now()
);

alter table tutors
  add column if not exists curriculums text[] not null default '{}',
  add column if not exists age_ranges text[] not null default '{}',
  add column if not exists email text not null default '',
  add column if not exists auth_user_id uuid references auth.users(id);

-- An application record, and — once matched — the record of the ongoing
-- engagement between that student and tutor (no separate "matches" table;
-- one join to tutors via matched_tutor_id is enough).
create table applications (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  student_email text not null,
  curriculum text not null check (curriculum in ('ib', 'a-level', 'igcse', 'gcse')),
  subject text not null,
  age_range text not null,
  message text not null default '',
  preferred_tutor_id uuid references tutors(id),
  status text not null default 'pending' check (status in ('pending', 'matched', 'declined')),
  matched_tutor_id uuid references tutors(id),
  matched_at timestamptz,
  created_at timestamptz not null default now()
);

-- One logged lesson. rate_cents/duration_minutes are a SNAPSHOT taken at
-- creation time — payouts must never be recomputed from tutors.hourly_rate_cents
-- directly, or editing a tutor's rate later would silently rewrite history.
create table sessions (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references tutors(id),
  application_id uuid not null references applications(id),
  scheduled_at timestamptz not null,
  duration_minutes integer not null default 60,
  rate_cents integer not null,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'completed', 'student_no_show', 'tutor_no_show', 'cancelled')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'invoiced', 'paid')),
  stripe_session_id text,
  tutor_paid_at timestamptz,
  created_at timestamptz not null default now()
);

alter table tutors enable row level security;
alter table applications enable row level security;
alter table sessions enable row level security;

-- Public read access to tutors (used by the marketing/directory/curriculum
-- pages); writes always go through server-side routes using the service role
-- key. Public code must select an explicit column list, never "*" — tutors
-- now carries auth_user_id and email, which must never reach the browser.
drop policy if exists "Public can read tutors" on tutors;
create policy "Public can read tutors" on tutors for select using (true);

-- No public policies on applications or sessions — they hold student PII and
-- payout data. All reads/writes go through server routes using the service
-- role key (mirrors how bookings was treated before this rewrite).
