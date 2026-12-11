-- =============================================================================
-- Termius: pilot seed data. Run after schema.sql.
--
-- Safe to run again at any time: it only inserts or updates centres, queue
-- numbers and slots, and never deletes bookings, alert sign-ups, feedback or
-- events. Re-running it on a later day adds slots for the new days.
--
-- The queue numbers below are starting values for the pilot. Centre staff
-- overwrite them from /admin.
-- =============================================================================

-- 1. Centres -------------------------------------------------------------------
insert into public.centres (slug, name, district, address, opening_hours, avg_service_min)
values
  ('yunusobod',     'Yunusobod DXM',      'Yunusobod',      'Yunusobod, Tashkent',      '09:00–18:00', 7),
  ('chilonzor',     'Chilonzor DXM',      'Chilonzor',      'Chilonzor, Tashkent',      '09:00–18:00', 8),
  ('mirzo-ulugbek', 'Mirzo Ulug''bek DXM', 'Mirzo Ulug''bek', 'Mirzo Ulug''bek, Tashkent', '09:00–18:00', 9),
  ('yakkasaroy',    'Yakkasaroy DXM',     'Yakkasaroy',     'Yakkasaroy, Tashkent',     '09:00–18:00', 6)
on conflict (slug) do update set
  name            = excluded.name,
  district        = excluded.district,
  address         = excluded.address,
  opening_hours   = excluded.opening_hours,
  avg_service_min = excluded.avg_service_min;

-- 2. Live queue: one row per centre, a spread of short / medium / long waits ------
--    estimated wait = waiting_count x avg_service_min
--      Yunusobod       4 x 7 = 28 min (amber)
--      Chilonzor       8 x 8 = 64 min (red)
--      Mirzo Ulug'bek  1 x 9 =  9 min (green)
--      Yakkasaroy      5 x 6 = 30 min (amber)
insert into public.queue_status (centre_id, waiting_count, serving_number, is_down, updated_at)
select c.id, v.waiting_count, v.serving_number, false, now()
from (
  values
    ('yunusobod',     4, 37),
    ('chilonzor',     8, 52),
    ('mirzo-ulugbek', 1, 18),
    ('yakkasaroy',    5, 44)
) as v (slug, waiting_count, serving_number)
join public.centres c on c.slug = v.slug
on conflict (centre_id) do update set
  waiting_count  = excluded.waiting_count,
  serving_number = excluded.serving_number,
  is_down        = excluded.is_down,
  updated_at     = now();

-- 3. Slots: every 30 minutes from 09:00 to 17:30 (last slot ends 18:00),
--    capacity 4, for today and the next 6 days. "Today" is today's date in
--    Tashkent (the database clock runs on UTC).
insert into public.slots (centre_id, date, start_time, capacity)
select
  c.id,
  (now() at time zone 'Asia/Tashkent')::date + day_offset,
  time '09:00' + slot_index * interval '30 minutes',
  4
from public.centres c
cross join generate_series(0, 6) as day_offset
cross join generate_series(0, 17) as slot_index
on conflict (centre_id, date, start_time) do nothing;

-- 4. Check --------------------------------------------------------------------
select
  c.name,
  q.waiting_count,
  q.waiting_count * c.avg_service_min as est_wait_min,
  count(s.id)                         as slots,
  min(s.date)                         as first_day,
  max(s.date)                         as last_day
from public.centres c
join public.queue_status q on q.centre_id = c.id
left join public.slots s on s.centre_id = c.id
group by c.name, q.waiting_count, c.avg_service_min
order by c.name;
