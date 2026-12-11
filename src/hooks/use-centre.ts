"use client";

import { useCallback, useEffect, useState } from "react";
import { compareSlots, newerQueue, tashkentNow } from "@/lib/queue";
import { subscribeToChanges, type LiveState } from "@/lib/realtime";
import { getSupabase } from "@/lib/supabase";
import type { Centre, QueueStatus, Slot } from "@/lib/types";

const POLL_MS = 60_000;

/** The centre (null if the slug is unknown) with its queue and slots from today on. */
async function fetchCentre(slug: string) {
  const supabase = getSupabase();
  const { data: centre, error } = await supabase
    .from("centres")
    .select("*, queue_status(*)")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!centre) return null;

  const { data: slots, error: slotsError } = await supabase
    .from("slots")
    .select("*")
    .eq("centre_id", centre.id)
    .gte("date", tashkentNow().date)
    .order("date")
    .order("start_time");
  if (slotsError) throw slotsError;

  const { queue_status, ...rest } = centre;
  return { centre: rest, queue: queue_status, slots };
}

type State =
  | { status: "loading" }
  | { status: "not_found" }
  | { status: "error" }
  | { status: "ready"; centre: Centre; queue: QueueStatus | null; slots: Slot[] };

/** One centre by slug, with its live queue and upcoming slots, kept fresh over Realtime. */
export function useCentre(slug: string) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [live, setLive] = useState<LiveState>("connecting");

  // State is only set in promise callbacks, never synchronously inside an effect.
  const load = useCallback(() => {
    fetchCentre(slug).then(
      (result) => {
        if (!result) return setState({ status: "not_found" });
        setState((prev) => ({
          status: "ready",
          centre: result.centre,
          queue: newerQueue(prev.status === "ready" ? prev.queue : null, result.queue),
          slots: result.slots,
        }));
      },
      // Keep showing the last good data if a refresh fails.
      () => setState((prev) => (prev.status === "ready" ? prev : { status: "error" })),
    );
  }, [slug]);

  useEffect(() => {
    load();
    const poll = window.setInterval(load, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(poll);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  const centreId = state.status === "ready" ? state.centre.id : null;

  useEffect(() => {
    if (!centreId) return;
    const filter = `centre_id=eq.${centreId}`;
    return subscribeToChanges(
      `centre-${centreId}`,
      [
        {
          table: "queue_status",
          filter,
          onChange: (payload) => {
            if (payload.eventType === "DELETE") return;
            const row = payload.new as QueueStatus;
            setState((prev) =>
              prev.status === "ready" ? { ...prev, queue: newerQueue(prev.queue, row) } : prev,
            );
          },
        },
        {
          table: "slots",
          filter,
          onChange: (payload) => {
            setState((prev) => {
              if (prev.status !== "ready") return prev;
              if (payload.eventType === "DELETE") {
                const gone = (payload.old as Partial<Slot>).id;
                return { ...prev, slots: prev.slots.filter((s) => s.id !== gone) };
              }
              const row = payload.new as Slot;
              const others = prev.slots.filter((s) => s.id !== row.id);
              return { ...prev, slots: [...others, row].sort(compareSlots) };
            });
          },
        },
      ],
      setLive,
    );
  }, [centreId]);

  return { state, live, retry: load };
}
