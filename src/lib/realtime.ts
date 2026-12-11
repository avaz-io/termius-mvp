"use client";

import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

export type LiveState = "connecting" | "live" | "offline";

type Listener = {
  table: "queue_status" | "slots";
  /** PostgREST-style filter, e.g. "centre_id=eq.<uuid>" */
  filter?: string;
  onChange: (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => void;
};

/**
 * Subscribe to row changes over Supabase Realtime. Returns an unsubscribe function.
 * onState reports whether updates are flowing ("live") so the UI can say so honestly.
 */
export function subscribeToChanges(
  name: string,
  listeners: Listener[],
  onState: (state: LiveState) => void,
): () => void {
  let supabase: ReturnType<typeof getSupabase>;
  try {
    supabase = getSupabase();
  } catch {
    return () => {};
  }

  // A unique topic per subscription, so a quick unmount/remount never reuses a closing channel.
  const channel = supabase.channel(`${name}:${Math.random().toString(36).slice(2, 10)}`);
  for (const listener of listeners) {
    channel.on(
      "postgres_changes",
      { event: "*", schema: "public", table: listener.table, filter: listener.filter },
      listener.onChange,
    );
  }
  channel.subscribe((status) => {
    if (status === "SUBSCRIBED") onState("live");
    else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
      onState("offline");
    }
  });

  return () => {
    void supabase.removeChannel(channel);
  };
}
