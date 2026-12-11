"use client";

import { useCallback, useSyncExternalStore } from "react";
import { getWatch, setWatch, subscribeWatch } from "@/lib/go-now-watch";

/** The Go-now wait limit (minutes) this visitor is watching for at a centre, or null. */
export function useGoNowWatch(centreId: string) {
  const threshold = useSyncExternalStore(
    subscribeWatch,
    () => getWatch(centreId),
    () => null,
  );
  const update = useCallback((value: number | null) => setWatch(centreId, value), [centreId]);
  return [threshold, update] as const;
}
