"use client";

// Which centres this visitor reserved a Go-now alert for, and their wait limit.
// Kept for this browser tab (sessionStorage), so moving between the centre page
// and the ticket page keeps watching. Real SMS alerts come with payments.

const KEY = "termius.goNowWatch";
const listeners = new Set<() => void>();

function read(): Record<string, number> {
  try {
    const value = JSON.parse(window.sessionStorage.getItem(KEY) ?? "{}");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

export function getWatch(centreId: string): number | null {
  const value = read()[centreId];
  return typeof value === "number" ? value : null;
}

export function setWatch(centreId: string, thresholdMin: number | null) {
  const all = read();
  if (thresholdMin === null) delete all[centreId];
  else all[centreId] = thresholdMin;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Storage disabled: the alert still works until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeWatch(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}
