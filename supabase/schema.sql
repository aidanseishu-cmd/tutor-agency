-- Run this in the Supabase SQL editor once the project is created.

create table tutors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  bio text not null default '',
  subjects text[] not null default '{}',
  hourly_rate_cents integer not null,
  photo_url text,
  meeting_link text not null default '',
  created_at timestamptz not null default now()
);

create table tutor_slots (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references tutors(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  is_booked boolean not null default false
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references tutors(id),
  slot_id uuid not null references tutor_slots(id),
  student_name text not null,
  student_email text not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  stripe_session_id text,
  created_at timestamptz not null default now()
);

-- Public read access to tutors and open slots; writes go through the server (service role) only.
alter table tutors enable row level security;
alter table tutor_slots enable row level security;
alter table bookings enable row level security;

create policy "Public can read tutors" on tutors for select using (true);
create policy "Public can read tutor slots" on tutor_slots for select using (true);
-- No public policies on bookings — all booking reads/writes go through server-side API routes using the service role key.
