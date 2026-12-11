"use client";

import { getSupabase } from "@/lib/supabase";

export type EventType = "page_view" | "centre_view";

/**
 * Log a usage event for traction stats. Fire-and-forget: never throws, never
 * blocks rendering. Skipped in development and for automated browsers
 * (navigator.webdriver), so test runs don't inflate the real numbers.
 */
export function track(type: EventType, centreId?: string) {
  if (process.env.NODE_ENV !== "production") return;
  if (typeof window === "undefined" || navigator.webdriver) return;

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
