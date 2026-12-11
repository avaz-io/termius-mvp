"use server";

import { redirect } from "next/navigation";
import { ALERT_THRESHOLDS } from "@/lib/alerts";
import { normalizeUzPhone } from "@/lib/phone";
import { getSupabase } from "@/lib/supabase";

// Public actions: anyone can book a slot or pre-order an alert. They run with
// the public key (Row Level Security applies), and validate every input again
// on the server: the form's own checks are only for quick feedback.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function text(formData: FormData, field: string) {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

// ---------------------------------------------------------------------------
// Book a free 30-minute slot
// ---------------------------------------------------------------------------

export type BookError = "name" | "phone" | "full" | "started" | "not_found" | "failed";
export type BookState = { error: BookError | null };

export async function bookSlot(_prev: BookState, formData: FormData): Promise<BookState> {
  const slotId = text(formData, "slot_id");
  const name = text(formData, "name").trim().replace(/\s+/g, " ");
  const phone = normalizeUzPhone(text(formData, "phone"));

  if (!UUID.test(slotId)) return { error: "not_found" };
  if (name.length < 2 || name.length > 80) return { error: "name" };
  if (!phone) return { error: "phone" };

  let code: string;
  try {
    // book_slot() claims a place atomically and makes the booking code.
    const { data, error } = await getSupabase().rpc("book_slot", { slot_id: slotId, name, phone });
    if (error) {
      const message = error.message ?? "";
      if (message.includes("SLOT_FULL")) return { error: "full" };
      if (message.includes("SLOT_STARTED")) return { error: "started" };
      if (message.includes("SLOT_NOT_FOUND")) return { error: "not_found" };
      if (message.includes("INVALID_PHONE")) return { error: "phone" };
      if (message.includes("INVALID_NAME")) return { error: "name" };
      throw error;
    }
    code = data.code;
  } catch (error) {
    console.error("[booking] book_slot failed", error);
    return { error: "failed" };
  }

  redirect(`/ticket/${code}?new=1`);
}

// ---------------------------------------------------------------------------
// Go-now alert pre-order (5,000 UZS per visit; nothing is charged in the pilot)
// ---------------------------------------------------------------------------

export type AlertState =
  | { status: "idle" }
  | { status: "error"; error: "phone" | "failed" }
  | { status: "ok"; threshold: number };

export async function reserveAlert(_prev: AlertState, formData: FormData): Promise<AlertState> {
  const centreId = text(formData, "centre_id");
  const phone = normalizeUzPhone(text(formData, "phone"));
  const threshold = Number(text(formData, "threshold"));

  if (!phone) return { status: "error", error: "phone" };
  if (!UUID.test(centreId) || !(ALERT_THRESHOLDS as readonly number[]).includes(threshold)) {
    return { status: "error", error: "failed" };
  }

  // Insert only: visitors can't read alert_signups back, so no .select().
  const { error } = await getSupabase()
    .from("alert_signups")
    .insert({ centre_id: centreId, phone, threshold_minutes: threshold });
  if (error) {
    console.error("[alerts] pre-order failed", error);
    return { status: "error", error: "failed" };
  }
  return { status: "ok", threshold };
}
