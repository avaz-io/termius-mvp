"use client";

import { getSupabase, isMissingColumnError } from "@/lib/supabase";
import { TEAM_DEVICE_EVENT } from "@/lib/track-events";
import { getVisitorId, resetVisitorId } from "@/lib/visitor";

export type EventType = "page_view" | "centre_view" | "booking_created" | "alert_preorder";


// "This is me" opt-out: team devices set this flag in the staff panel, so
// rehearsals and demos don't count as real visits.
const OPT_OUT_KEY = "termius.noTrack";
const optOutListeners = new Set<() => void>();

export function isTrackingOptedOut() {
  try {
    return window.localStorage.getItem(OPT_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

export function setTrackingOptOut(optOut: boolean) {
  const wasOptedOut = isTrackingOptedOut();
  try {
    if (optOut) window.localStorage.setItem(OPT_OUT_KEY, "1");
    else window.localStorage.removeItem(OPT_OUT_KEY);
  } catch {
    // Storage disabled: nothing to remember.
  }
  if (optOut && !wasOptedOut) {
    // Leave out what this device already sent. No id yet means nothing was sent.
    const visitorId = getVisitorId({ create: false });
    if (visitorId) send(TEAM_DEVICE_EVENT, undefined, visitorId);
  } else if (!optOut && wasOptedOut) {
    // From now on this device counts again, as a new visitor: the old id stays left out.
    resetVisitorId();
  }
  optOutListeners.forEach((listener) => listener());
}

export function subscribeTrackingOptOut(onChange: () => void) {
  optOutListeners.add(onChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === OPT_OUT_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    optOutListeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Log a usage event for traction stats. Fire-and-forget: never throws, never
 * blocks rendering. Skipped in development, for automated browsers
 * (navigator.webdriver) and on devices marked "This is me", so test runs and
 * team rehearsals don't inflate the real numbers.
 */
export function track(type: EventType, centreId?: string) {
  if (isTrackingOptedOut()) return;
  send(type, centreId, getVisitorId());
}

/**
 * Visitor id to send with feedback. On a "This is me" device the id is marked
 * as a team device first, so the stats leave that feedback out too.
 */
export function visitorIdForFeedback() {
  const visitorId = getVisitorId();
  if (visitorId && isTrackingOptedOut()) send(TEAM_DEVICE_EVENT, undefined, visitorId);
  return visitorId;
}

// Set once the database says it has no visitor_id column yet (migration 001
// not run): from then on events are sent without it, so nothing is lost.
let visitorColumnMissing = false;

function send(type: string, centreId: string | undefined, visitorId: string | null) {
  if (process.env.NODE_ENV !== "production") return;
  if (typeof window === "undefined" || navigator.webdriver) return;

  const insert = async () => {
    const db = getSupabase();
    const row = { type, centre_id: centreId ?? null };
    if (visitorId && !visitorColumnMissing) {
      const { error } = await db.from("events").insert({ ...row, visitor_id: visitorId });
      if (!isMissingColumnError(error)) return;
      visitorColumnMissing = true;
    }
    if (type !== TEAM_DEVICE_EVENT) await db.from("events").insert(row);
  };

  // Let the page finish its own work first.
  const run = () => {
    try {
      insert().catch(() => {});
    } catch {
      // Not configured or offline: stats are optional, the page is not.
    }
  };
  if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 3000 });
  else setTimeout(run, 0);
}
