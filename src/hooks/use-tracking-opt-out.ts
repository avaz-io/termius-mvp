"use client";

import { useSyncExternalStore } from "react";
import { isTrackingOptedOut, setTrackingOptOut, subscribeTrackingOptOut } from "@/lib/track";

/** Whether this device is excluded from visit stats ("This is me"). */
export function useTrackingOptOut() {
  const optedOut = useSyncExternalStore(subscribeTrackingOptOut, isTrackingOptedOut, () => false);
  return [optedOut, setTrackingOptOut] as const;
}
