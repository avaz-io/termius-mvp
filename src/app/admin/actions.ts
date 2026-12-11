"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_PATH,
  ADMIN_SESSION_SECONDS,
  isAdminConfigured,
  passcodeMatches,
  requireAdmin,
  sessionToken,
} from "@/lib/admin-auth";
import { addDays, tashkentNow } from "@/lib/queue";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import type { QueueStatus } from "@/lib/types";

// Every action here is a public POST endpoint: each one checks the staff
// cookie first (requireAdmin) and validates its input before touching the
// database with the secret key.

// ---------------------------------------------------------------------------
// Passcode
// ---------------------------------------------------------------------------

export type LoginState = { error: "wrong" | "not_configured" | null };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!isAdminConfigured()) return { error: "not_configured" };

  const input = formData.get("passcode");
  const passcode = typeof input === "string" ? input.trim().slice(0, 200) : "";
  if (!passcode || !passcodeMatches(passcode)) {
    // Slow down guessing a little.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { error: "wrong" };
  }

  const https = (await headers()).get("x-forwarded-proto") === "https";
  (await cookies()).set(ADMIN_COOKIE, sessionToken(), {
    httpOnly: true,
    secure: https,
    sameSite: "lax",
    path: ADMIN_COOKIE_PATH,
    maxAge: ADMIN_SESSION_SECONDS,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: ADMIN_COOKIE_PATH });
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Queue updates
// ---------------------------------------------------------------------------

export type QueueOp = "arrived" | "next" | "plus5" | "minus5" | "reset";
export type QueueResult =
  | { ok: true; queue: QueueStatus }
  | { ok: false; error: "empty" | "invalid" | "busy" | "failed" };

const OPS: readonly QueueOp[] = ["arrived", "next", "plus5", "minus5", "reset"];
const MAX_WAITING = 999;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type QueueChange = Partial<Pick<QueueStatus, "waiting_count" | "serving_number" | "is_down">>;

const clampWaiting = (n: number) => Math.min(MAX_WAITING, Math.max(0, n));

function applyOp(op: QueueOp, row: QueueStatus): QueueChange | "empty" {
  switch (op) {
    case "arrived":
      return { waiting_count: clampWaiting(row.waiting_count + 1) };
    case "next":
      if (row.waiting_count <= 0) return "empty";
      return { waiting_count: row.waiting_count - 1, serving_number: row.serving_number + 1 };
    case "plus5":
      return { waiting_count: clampWaiting(row.waiting_count + 5) };
    case "minus5":
      return { waiting_count: clampWaiting(row.waiting_count - 5) };
    case "reset":
      return { waiting_count: 0 };
  }
}

/**
 * Read the row, compute the change, and write it only if nobody else changed
 * the row in between (compare-and-swap on updated_at). Two staff tapping at
 * once both count; neither overwrites the other. The database trigger sets
 * updated_at = now() on every update.
 */
async function updateQueue(
  centreId: string,
  compute: (row: QueueStatus) => QueueChange | "empty",
): Promise<QueueResult> {
  const db = getSupabaseAdmin();
  try {
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data: row, error } = await db
        .from("queue_status")
        .select("*")
        .eq("centre_id", centreId)
        .maybeSingle();
      if (error) throw error;

      if (!row) {
        // No queue row yet for this centre: create an empty one, then retry.
        const { error: insertError } = await db.from("queue_status").insert({ centre_id: centreId });
        if (insertError?.code === "23503") return { ok: false, error: "invalid" }; // no such centre
        if (insertError && insertError.code !== "23505") throw insertError;
        continue;
      }

      const change = compute(row);
      if (change === "empty") return { ok: false, error: "empty" };

      const { data: updated, error: updateError } = await db
        .from("queue_status")
        .update(change)
        .eq("centre_id", centreId)
        .eq("updated_at", row.updated_at)
        .select()
        .maybeSingle();
      if (updateError) throw updateError;
      if (updated) return { ok: true, queue: updated };
      // Someone else updated the row in between: read it again.
    }
    return { ok: false, error: "busy" };
  } catch (error) {
    console.error("[admin] queue update failed", error);
    return { ok: false, error: "failed" };
  }
}

export async function changeQueue(centreId: string, op: QueueOp): Promise<QueueResult> {
  await requireAdmin();
  if (typeof centreId !== "string" || !UUID.test(centreId) || !OPS.includes(op)) {
    return { ok: false, error: "invalid" };
  }
  return updateQueue(centreId, (row) => applyOp(op, row));
}

export async function setWaitingCount(centreId: string, waiting: number): Promise<QueueResult> {
  await requireAdmin();
  if (
    typeof centreId !== "string" ||
    !UUID.test(centreId) ||
    !Number.isInteger(waiting) ||
    waiting < 0 ||
    waiting > MAX_WAITING
  ) {
    return { ok: false, error: "invalid" };
  }
  return updateQueue(centreId, () => ({ waiting_count: waiting }));
}

export async function setSystemDown(centreId: string, isDown: boolean): Promise<QueueResult> {
  await requireAdmin();
  if (typeof centreId !== "string" || !UUID.test(centreId) || typeof isDown !== "boolean") {
    return { ok: false, error: "invalid" };
  }
  return updateQueue(centreId, () => ({ is_down: isDown }));
}

// ---------------------------------------------------------------------------
// Bookings for today or tomorrow (anon can't read bookings, so this goes through the server)
// ---------------------------------------------------------------------------

export type AdminBooking = { id: string; time: string; name: string; code: string };
export type BookingsResult = { ok: true; bookings: AdminBooking[] } | { ok: false };

export type BookingsDay = "today" | "tomorrow";

export async function getBookings(centreId: string, day: BookingsDay): Promise<BookingsResult> {
  await requireAdmin();
  if (typeof centreId !== "string" || !UUID.test(centreId) || (day !== "today" && day !== "tomorrow")) {
    return { ok: false };
  }
  const today = tashkentNow().date;
  const date = day === "today" ? today : addDays(today, 1);

  const { data, error } = await getSupabaseAdmin()
    .from("bookings")
    .select("id, name, code, slots!inner(date, start_time)")
    .eq("centre_id", centreId)
    .eq("slots.date", date);
  if (error) {
    console.error("[admin] loading bookings failed", error);
    return { ok: false };
  }

  // Only what the list shows: no phone numbers leave the server.
  const bookings = data
    .map((b) => ({ id: b.id, time: b.slots.start_time, name: b.name, code: b.code }))
    .sort((a, b) => a.time.localeCompare(b.time) || a.name.localeCompare(b.name));
  return { ok: true, bookings };
}
