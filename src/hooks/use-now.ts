"use client";

import { useSyncExternalStore } from "react";

// One shared clock for every "Updated X min ago" label, ticking every 30 s.
// The server snapshot is 0: prerendered HTML must not depend on the current
// time (Cache Components), and these labels only appear once live data has
// loaded in the browser anyway.

const TICK_MS = 30_000;
let now = 0;
let timer: number | undefined;
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  if (listeners.size === 1) {
    timer = window.setInterval(() => {
      now = Date.now();
      listeners.forEach((listener) => listener());
    }, TICK_MS);
  }
  return () => {
    listeners.delete(onChange);
    if (listeners.size === 0) window.clearInterval(timer);
  };
}

function getSnapshot() {
  if (now === 0) now = Date.now();
  return now;
}

function getServerSnapshot() {
  return 0;
}

export function useNow() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
