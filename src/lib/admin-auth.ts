import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Staff access for the pilot: one shared passcode (ADMIN_PASSCODE).
// After a correct passcode the browser gets an httpOnly cookie holding a keyed
// hash of the passcode (never the passcode itself). Changing ADMIN_PASSCODE
// logs every device out.

export const ADMIN_COOKIE = "termius_admin";
export const ADMIN_COOKIE_PATH = "/admin";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 12; // one working day

function getPasscode() {
  const passcode = process.env.ADMIN_PASSCODE;
  return passcode ? passcode : null;
}

export function isAdminConfigured() {
  return getPasscode() !== null;
}

function digest(value: string) {
  // Keyed with the server-only secret, so a copied cookie can't be used to
  // guess the passcode offline.
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "termius-admin";
  return createHmac("sha256", key).update(`admin-session:v1:${value}`).digest();
}

/** Constant-time passcode check. */
export function passcodeMatches(input: string) {
  const passcode = getPasscode();
  if (!passcode) return false;
  return timingSafeEqual(digest(input), digest(passcode));
}

/** The cookie value for a valid session. */
export function sessionToken() {
  const passcode = getPasscode();
  if (!passcode) throw new Error("ADMIN_PASSCODE is not set");
  return digest(passcode).toString("hex");
}

/** True if this request carries a valid admin cookie. */
export async function isAdmin() {
  const passcode = getPasscode();
  if (!passcode) return false;
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!value || !/^[0-9a-f]{64}$/.test(value)) return false;
  return timingSafeEqual(Buffer.from(value, "hex"), digest(passcode));
}

/** Call first in every admin page and server action: sends visitors without a valid cookie to the passcode form. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
