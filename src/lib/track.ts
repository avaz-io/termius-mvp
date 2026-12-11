"use client";

import { getSupabase } from "@/lib/supabase";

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
  try {
    if (optOut) window.localStorage.setItem(OPT_OUT_KEY, "1");
    else window.localStorage.removeItem(OPT_OUT_KEY);
  } catch {
    // Storage disabled: nothing to remember.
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
  if (process.env.NODE_ENV !== "production") return;
  if (typeof window === "undefined" || navigator.webdriver) return;
  if (isTrackingOptedOut()) return;

  const send = () => {
    try {
      getSupabase()
        .from("events")
        .insert({ type, centre_id: centreId ?? null })
        .then(
          () => {},
          () => {},
        );
    } catch {
      // Not configured or offline: stats are optional, the page is not.
    }
  };

  // Let the page finish its own work first.
  if ("requestIdleCallback" in window) window.requestIdleCallback(send, { timeout: 3000 });
  else setTimeout(send, 0);
}
