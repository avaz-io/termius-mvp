-- Traction stats: an anonymous visitor id on events and feedback.
-- Run once in the Supabase SQL Editor on a database created from an older schema.sql.
-- Safe to run again. New databases already get these columns from schema.sql.
--
-- visitor_id is a random id that the browser keeps in localStorage. It counts
-- unique visitors and lets the stats leave out team devices ("This is me").
-- It is not linked to a name or phone number.

alter table public.events   add column if not exists visitor_id uuid;
alter table public.feedback add column if not exists visitor_id uuid;

create index if not exists events_visitor_idx on public.events (visitor_id);

-- Let the API see the new columns straight away.
notify pgrst, 'reload schema';
