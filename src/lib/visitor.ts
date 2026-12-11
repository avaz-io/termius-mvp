// Anonymous visitor id: a random UUID kept in this browser's localStorage.
// It counts unique visitors and lets the stats leave out team devices. It is
// never linked to a name or phone number. Safe to import on the server (it
// just returns null there).

const VISITOR_KEY = "termius.visitorId";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

function randomUuid() {
  // randomUUID only exists on https and localhost; getRandomValues works everywhere.
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** This browser's visitor id, created on first use. Null if storage is blocked. */
export function getVisitorId({ create = true } = {}): string | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(VISITOR_KEY);
    if (isUuid(stored)) return stored;
    if (!create) return null;
    const id = randomUuid();
    window.localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return null;
  }
}

/** Forget the id: the next event starts a new, separate visitor. */
export function resetVisitorId() {
  try {
    window.localStorage.removeItem(VISITOR_KEY);
  } catch {
    // Storage blocked: there was nothing to forget.
  }
}
