# Termius MVP – project context for Claude Code

## What this is
A university startup MVP (NewUU × Uzum Entrepreneurship, MGMT401). Team "Group 4" (brand: Termius).
A **website** that shows the **live queue and free time slots** at government Public Services Centres
(Davlat xizmatlari markazi, DXM) in Tashkent, so people decide "go now or later" **before** they travel
and stop losing work hours and classes to waiting. Long-term plan: integrate into **my.gov.uz**.

The final pitch is **Saturday 12 Dec, 11:10**. The #1 grading criterion is a **working MVP shown live**.
Judges also grade **real users, customer feedback and attempts to sell (sign-ups / pre-orders)**.
So the MVP must: work reliably on a laptop and a phone, look polished, and **record real usage numbers**.

## Evidence we already have (use these exact numbers in copy)
Anonymous survey of 24 students about their last visit to a government office:
- 71% did not know how long they would wait before going
- 79% waited more than 30 minutes (nobody under 15 min); 33% waited 1–2 hours
- 75% took time off or left work early; 42% missed a class; 63% had to come back another day
- Most visited: DXM 33%, IIB (ID/passport) 25%, vehicle registration (YHXB) 25%

## Business model (keep consistent)
- Freemium. Seeing the live queue and booking a slot is **free**.
- Paid extra: **"Go now" alert, 5,000 UZS per visit**: notifies you when the queue gets short, and warns if the centre's system is down.
- Price logic: average wage ≈ 7.27M UZS/month ≈ 41,000 UZS/hour, so 5,000 UZS ≈ 7 minutes of pay.
- In the MVP there is **no real payment integration**. The "Get alert, 5,000 UZS" button records a **pre-order sign-up**
  (phone + centre) and shows "Payment via Click/Payme coming soon, we'll text you". It must never claim money was charged.

## Honesty rules (important)
- Never invent users, reviews, testimonials or usage numbers in the UI.
- Queue numbers in the pilot are entered by an admin (staff) in the admin panel. Label this clearly as
  "Pilot: queue updated by centre staff" with a "last updated X min ago" timestamp.
- Centre names: use generic district names, e.g. "Yunusobod DXM", "Chilonzor DXM", "Mirzo Ulug'bek DXM", "Yakkasaroy DXM".

## Tech stack
- Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + lucide-react icons + framer-motion (subtle only)
- Supabase (Postgres + Realtime) for data; Supabase JS client
- Deploy on Vercel
- Package manager: npm

## Design direction ("must look great on a projector")
- Brand colours: navy `#14213D` (primary / dark surfaces), orange `#E86A1F` (accent / CTAs), light surface `#F3F5F8`,
  ink `#222A38`, muted `#5B6678`, success green `#1E8E4E`, warning amber `#B7790F`, danger red `#C0392B`.
- Font: Inter (via next/font). Large, confident headings; generous whitespace; rounded-2xl cards; soft shadows.
- Signature element: a **pulsing "LIVE" dot** and a big queue number with a colour-coded status
  (green = short wait < 15 min, amber = 15–45 min, red = 45+ min or system down).
- Mobile-first (most users are on phones), but the landing page must also look impressive full-screen on a projector.
- UI language: English by default with an **O'zbekcha** toggle (simple dictionary, no heavy i18n library).

## Data model (Supabase)
- `centres` (id, slug, name, district, address, opening_hours, avg_service_min)
- `queue_status` (centre_id PK/FK, waiting_count, serving_number, is_down, updated_at)
- `slots` (id, centre_id, date, start_time, capacity, booked_count)
- `bookings` (id, centre_id, slot_id, name, phone, code, created_at)
- `alert_signups` (id, centre_id, phone, threshold_minutes, created_at): the 5,000 UZS pre-orders
- `feedback` (id, rating 1–5, message, page, created_at)
- `events` (id, type, centre_id, created_at): page views and clicks for traction stats
- Estimated wait = waiting_count × avg_service_min.
- RLS: anon can SELECT centres/queue_status/slots and INSERT bookings/alert_signups/feedback/events.
  Admin writes go through Next.js server actions/route handlers using the service role key, protected by `ADMIN_PASSCODE`.

## Working rules
- Small, working steps. After each step: run `npm run build` (must pass), then `git add -A && git commit -m "<clear message>"`.
- Never commit secrets. Keep `.env.local` in .gitignore and maintain `.env.example`.
- Prefer simple, readable code over clever abstractions. This is a 2-day MVP.
