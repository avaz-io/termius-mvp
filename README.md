# Termius

See the live queue and free time slots at Public Services Centres (DXM) in Tashkent, so you can decide
to go now or later, before you travel.

Pilot project by Group 4, NewUU × Uzum Entrepreneurship. Queue data in the pilot is updated by centre staff.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase keys and admin passcode
npm run dev
```

Open http://localhost:3000.

## Database (Supabase)

In the Supabase SQL Editor, run `supabase/schema.sql`, then `supabase/seed.sql`.
The seed can be re-run at any time (it adds new days' slots and never deletes bookings).
Re-running the schema deletes all data, so after launch change it with small `ALTER` statements.

Migrations for a database created from an older schema live in `supabase/migrations/`. Run each one
once in the SQL Editor, in order (they are safe to run again):

- `001_visitor_ids.sql`: anonymous visitor ids for the unique-visitor count in `/admin/stats`.

## Staff panel

Open `/admin` and enter `ADMIN_PASSCODE`. Staff update the live queue there ("+1 arrived", "Call next",
"System down"), and the public centre pages update within about a second. On team phones and laptops,
switch on "This is me" so rehearsal visits are not counted in the stats.

`/admin/stats` shows traction for the pitch: unique visitors, page and centre views, bookings,
Go-now pre-orders (with potential revenue), feedback, a daily chart and a "Copy summary" button.
Team devices ("This is me") are left out, including anything they did before the switch was turned on.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Supabase · Vercel
