import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types";

// Browser-safe Supabase client. Uses the public (anon / sb_publishable_) key,
// so Row Level Security decides what it can do: read centres, queue_status and
// slots; insert bookings, alert_signups, feedback and events; call book_slot().
// Inserts must not chain .select(): visitors cannot read those tables back.

let client: SupabaseClient<Database> | undefined;

export function getSupabase(): SupabaseClient<Database> {
  if (client) return client;

  // Written out in full so Next.js can inline them into the browser bundle.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local",
    );
  }

  client = createClient<Database>(url, key, {
    // No user accounts in the MVP: skip session storage and token refresh.
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return client;
}

/**
 * True when the API rejected a column it doesn't know, e.g. visitor_id before
 * supabase/migrations/001_visitor_ids.sql has run. Callers then retry without it.
 */
export function isMissingColumnError(error: { code?: string } | null | undefined) {
  return error?.code === "PGRST204" || error?.code === "42703";
}
