import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

// Visitors can't read the bookings table, so tickets are looked up on the
// server by their code. Only what the ticket shows leaves the server: no name,
// no phone number.

export const TICKET_CODE = /^TRM-[A-Z0-9]{4}$/;

export type Ticket = {
  code: string;
  date: string;
  time: string;
  centre: {
    id: string;
    slug: string;
    name: string;
    address: string;
    opening_hours: string;
    avg_service_min: number;
  };
};

/** Normalised code ("trm-4k7q" -> "TRM-4K7Q"), or null if it can't be a booking code. */
export function parseTicketCode(raw: string) {
  let code = raw;
  try {
    code = decodeURIComponent(raw);
  } catch {
    return null;
  }
  code = code.trim().toUpperCase();
  return TICKET_CODE.test(code) ? code : null;
}

export async function getTicket(code: string): Promise<Ticket | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("bookings")
    .select(
      "code, slots!inner(date, start_time), centres!bookings_centre_id_fkey(id, slug, name, address, opening_hours, avg_service_min)",
    )
    .eq("code", code)
    .maybeSingle();
  if (error) throw error;
  if (!data || !data.centres) return null;
  return { code: data.code, date: data.slots.date, time: data.slots.start_time, centre: data.centres };
}
