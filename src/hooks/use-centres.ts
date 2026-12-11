"use client";

import { useCallback, useEffect, useState } from "react";
import { newerQueue } from "@/lib/queue";
import { subscribeToChanges, type LiveState } from "@/lib/realtime";
import { getSupabase } from "@/lib/supabase";
import type { CentreWithQueue, QueueStatus } from "@/lib/types";

const POLL_MS = 60_000;

async function fetchCentres() {
  const { data, error } = await getSupabase().from("centres").select("*, queue_status(*)").order("name");
  if (error) throw error;
  return data;
}

/**
 * All centres with their live queue. Realtime keeps it fresh; polling is the safety net.
 * `initial` (e.g. loaded on the server) shows data immediately; it is refreshed on mount.
 */
export function useCentres(initial: CentreWithQueue[] | null = null) {
  const [centres, setCentres] = useState<CentreWithQueue[] | null>(initial);
  const [error, setError] = useState(false);
  const [live, setLive] = useState<LiveState>("connecting");

  // State is only set in promise callbacks, never synchronously inside an effect.
  const load = useCallback(() => {
    fetchCentres().then(
      (data) => {
        setCentres((prev) =>
          data.map((centre) => {
            const before = prev?.find((c) => c.id === centre.id)?.queue_status ?? null;
            return { ...centre, queue_status: newerQueue(before, centre.queue_status) };
          }),
        );
        setError(false);
      },
      () => setError(true),
    );
  }, []);

  /** Merge a fresh queue row (from Realtime or a staff action), keeping whichever is newer. */
  const applyQueue = useCallback((row: QueueStatus) => {
    setCentres(
      (prev) =>
        prev?.map((c) =>
          c.id === row.centre_id ? { ...c, queue_status: newerQueue(c.queue_status, row) } : c,
        ) ?? prev,
    );
  }, []);

  useEffect(() => {
    load();

    const unsubscribe = subscribeToChanges(
      "centres",
      [
        {
          table: "queue_status",
          onChange: (payload) => {
            if (payload.eventType === "DELETE") return load();
            applyQueue(payload.new as QueueStatus);
          },
        },
      ],
      setLive,
    );

    const poll = window.setInterval(load, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      unsubscribe();
      window.clearInterval(poll);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load, applyQueue]);

  return { centres, error, live, retry: load, applyQueue };
}
