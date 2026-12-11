-- =============================================================================
-- Termius: database schema (Supabase / Postgres)
--
-- Paste into Supabase -> SQL Editor and Run. Safe to run again: it drops and
-- recreates every Termius table and function.
--
-- WARNING: re-running DELETES ALL DATA in these tables, including real bookings,
-- alert pre-orders, feedback and events. After real users arrive, do not re-run
-- this file; change the schema with small ALTER statements instead.
--
-- Access model (see CLAUDE.md):
--   anon (website visitors)  SELECT centres, queue_status, slots
--                            INSERT bookings, alert_signups, feedback, events
--                            EXECUTE book_slot(...)
--                            no UPDATE / DELETE anywhere
--   service_role (admin)     everything, used only on the server (src/lib/supabase-admin.ts)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 0. Clean slate (reverse dependency order)
-- ---------------------------------------------------------------------------
drop function if exists public.book_slot(uuid, text, text);
drop table if exists public.events cascade;
drop table if exists public.feedback cascade;
drop table if exists public.alert_signups cascade;
drop table if exists public.bookings cascade;
drop table if exists public.slots cascade;
drop table if exists public.queue_status cascade;
drop table if exists public.centres cascade;
drop function if exists public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------

-- Public Services Centres (DXM)
create table public.centres (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  name            text not null check (char_length(name) between 2 and 100),
  district        text not null check (char_length(district) between 2 and 100),
  address         text not null check (char_length(address) between 2 and 200),
  opening_hours   text not null default '09:00–18:00',
  avg_service_min integer not null default 7 check (avg_service_min between 1 and 120),
  created_at      timestamptz not null default now()
);

-- Live queue, one row per centre. In the pilot, centre staff update it from /admin.
-- Estimated wait (minutes) = waiting_count * centres.avg_service_min
create table public.queue_status (
  centre_id      uuid primary key references public.centres (id) on delete cascade,
  waiting_count  integer not null default 0 check (waiting_count >= 0),
  serving_number integer not null default 0 check (serving_number >= 0),
  is_down        boolean not null default false,
  updated_at     timestamptz not null default now()
);

-- Bookable 30-minute time slots
create table public.slots (
  id           uuid primary key default gen_random_uuid(),
  centre_id    uuid not null references public.centres (id) on delete cascade,
  date         date not null,
  start_time   time not null,
  capacity     integer not null default 4 check (capacity > 0),
  booked_count integer not null default 0,
  constraint slots_booked_within_capacity check (booked_count between 0 and capacity),
  constraint slots_centre_date_time_key unique (centre_id, date, start_time)
);

-- Bookings. Create them through book_slot(), which checks capacity and makes the code.
-- "on delete restrict": a centre or slot that has real bookings cannot be deleted by accident.
create table public.bookings (
  id         uuid primary key default gen_random_uuid(),
  centre_id  uuid not null references public.centres (id) on delete restrict,
  slot_id    uuid not null references public.slots (id) on delete restrict,
  name       text not null check (char_length(btrim(name)) between 1 and 80),
  phone      text not null check (
               char_length(phone) <= 25
               and phone ~ '^[+0-9 ()-]+$'
               and regexp_replace(phone, '[^0-9]', '', 'g') ~ '^[0-9]{9,15}$'
             ),
  code       text not null unique check (code ~ '^TRM-[A-Z0-9]{4}$'),
  created_at timestamptz not null default now()
);

-- "Go now" alert pre-orders (5,000 UZS per visit, no payment taken in the MVP)
create table public.alert_signups (
  id                uuid primary key default gen_random_uuid(),
  centre_id         uuid not null references public.centres (id) on delete restrict,
  phone             text not null check (
                      char_length(phone) <= 25
                      and phone ~ '^[+0-9 ()-]+$'
                      and regexp_replace(phone, '[^0-9]', '', 'g') ~ '^[0-9]{9,15}$'
                    ),
  threshold_minutes integer not null default 15 check (threshold_minutes between 5 and 180),
  created_at        timestamptz not null default now()
);

-- Customer feedback
create table public.feedback (
  id         uuid primary key default gen_random_uuid(),
  rating     smallint not null check (rating between 1 and 5),
  message    text check (char_length(message) <= 2000),
  page       text check (char_length(page) <= 200),
  visitor_id uuid,  -- anonymous browser id (localStorage), see events
  created_at timestamptz not null default now()
);

-- Usage events (page views, clicks) for traction stats
create table public.events (
  id         uuid primary key default gen_random_uuid(),
  type       text not null check (type ~ '^[a-z][a-z0-9_.:-]{0,49}$'),
  centre_id  uuid references public.centres (id) on delete set null,
  -- Random id kept in the visitor's localStorage: counts unique visitors and
  -- lets the stats leave out team devices. Not linked to a name or phone.
  visitor_id uuid,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. Indexes (slots are already indexed by their unique (centre_id, date, start_time))
-- ---------------------------------------------------------------------------
create index bookings_slot_id_idx on public.bookings (slot_id);
create index bookings_centre_created_idx on public.bookings (centre_id, created_at desc);
create index alert_signups_centre_created_idx on public.alert_signups (centre_id, created_at desc);
create index feedback_created_idx on public.feedback (created_at desc);
create index events_type_created_idx on public.events (type, created_at desc);
create index events_centre_created_idx on public.events (centre_id, created_at desc);
create index events_visitor_idx on public.events (visitor_id);

-- ---------------------------------------------------------------------------
-- 3. Keep queue_status.updated_at fresh on every change ("updated X min ago")
-- ---------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger queue_status_set_updated_at
  before update on public.queue_status
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Privileges + Row Level Security
--    Table grants say WHAT a role may do; RLS policies say WHICH rows.
--    Both are set explicitly, so nothing depends on project defaults.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

revoke all on
  public.centres, public.queue_status, public.slots,
  public.bookings, public.alert_signups, public.feedback, public.events
from anon, authenticated;

grant select on public.centres, public.queue_status, public.slots to anon, authenticated;
grant insert on public.bookings, public.alert_signups, public.feedback, public.events
  to anon, authenticated;

grant all on
  public.centres, public.queue_status, public.slots,
  public.bookings, public.alert_signups, public.feedback, public.events
to service_role;

alter table public.centres       enable row level security;
alter table public.queue_status  enable row level security;
alter table public.slots         enable row level security;
alter table public.bookings      enable row level security;
alter table public.alert_signups enable row level security;
alter table public.feedback      enable row level security;
alter table public.events        enable row level security;

-- Public read
create policy "Anyone can read centres"
  on public.centres for select to anon, authenticated using (true);
create policy "Anyone can read queue status"
  on public.queue_status for select to anon, authenticated using (true);
create policy "Anyone can read slots"
  on public.slots for select to anon, authenticated using (true);

-- Public write-only (visitors can add rows but never read them back:
-- phone numbers stay private). With supabase-js, insert without .select().
create policy "Anyone can create bookings"
  on public.bookings for insert to anon, authenticated with check (true);
create policy "Anyone can sign up for alerts"
  on public.alert_signups for insert to anon, authenticated with check (true);
create policy "Anyone can leave feedback"
  on public.feedback for insert to anon, authenticated with check (true);
create policy "Anyone can log events"
  on public.events for insert to anon, authenticated with check (true);

-- No UPDATE or DELETE policies: anon and authenticated cannot change or remove rows.
-- service_role bypasses RLS and is only used on the server.

-- ---------------------------------------------------------------------------
-- 5. book_slot(slot_id, name, phone): book one place in a slot, atomically
--
--    supabase.rpc("book_slot", { slot_id, name, phone })
--    -> the new bookings row, e.g. { code: "TRM-4K7Q", ... }
--    Errors (error.message): INVALID_NAME, INVALID_PHONE, SLOT_NOT_FOUND,
--                            SLOT_FULL, SLOT_STARTED
--
--    The conditional UPDATE locks the slot row, so two people can never take
--    the last place at the same time. Any error rolls the whole booking back.
-- ---------------------------------------------------------------------------
create function public.book_slot(slot_id uuid, name text, phone text)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  -- Booking code alphabet without look-alikes (no 0/O, 1/I/L)
  v_alphabet constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  v_name     text := btrim(coalesce(book_slot.name, ''));
  v_phone    text := btrim(coalesce(book_slot.phone, ''));
  v_slot     public.slots;
  v_booking  public.bookings;
  v_code     text;
  v_attempt  integer := 0;
begin
  if char_length(v_name) not between 1 and 80 then
    raise exception 'INVALID_NAME' using errcode = '22023';
  end if;

  if char_length(v_phone) > 25
     or v_phone !~ '^[+0-9 ()-]+$'
     or regexp_replace(v_phone, '[^0-9]', '', 'g') !~ '^[0-9]{9,15}$' then
    raise exception 'INVALID_PHONE' using errcode = '22023';
  end if;

  -- Claim a place: only succeeds if the slot exists, has room and has not started yet
  -- (slot times are Tashkent local time).
  update public.slots s
     set booked_count = s.booked_count + 1
   where s.id = book_slot.slot_id
     and s.booked_count < s.capacity
     and (s.date + s.start_time) > (now() at time zone 'Asia/Tashkent')
  returning s.* into v_slot;

  if not found then
    select * into v_slot from public.slots s where s.id = book_slot.slot_id;
    if not found then
      raise exception 'SLOT_NOT_FOUND' using errcode = 'P0002';
    elsif v_slot.booked_count >= v_slot.capacity then
      raise exception 'SLOT_FULL' using errcode = 'P0001';
    else
      raise exception 'SLOT_STARTED' using errcode = 'P0001';
    end if;
  end if;

  -- Insert with a fresh short code; retry on the (rare) code collision.
  loop
    v_attempt := v_attempt + 1;
    v_code := 'TRM-' || (
      select string_agg(substr(v_alphabet, 1 + floor(random() * char_length(v_alphabet))::integer, 1), '')
      from generate_series(1, 4)
    );
    begin
      insert into public.bookings (centre_id, slot_id, name, phone, code)
      values (v_slot.centre_id, v_slot.id, v_name, v_phone, v_code)
      returning * into v_booking;
      return v_booking;
    exception when unique_violation then
      if v_attempt >= 20 then
        raise;
      end if;
    end;
  end loop;
end;
$$;

revoke all on function public.book_slot(uuid, text, text) from public;
grant execute on function public.book_slot(uuid, text, text) to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 6. Realtime: stream changes of queue_status and slots to the browser
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'queue_status'
  ) then
    alter publication supabase_realtime add table public.queue_status;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'slots'
  ) then
    alter publication supabase_realtime add table public.slots;
  end if;
end;
$$;
