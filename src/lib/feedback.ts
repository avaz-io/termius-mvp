export const FEEDBACK_RATINGS = [1, 2, 3, 4, 5] as const;
export const FEEDBACK_MAX_LENGTH = 1000;

/**
 * The page a feedback came from, without query string or private bits:
 * a ticket URL carries the booking code, so it is stored as /ticket/[code].
 */
export function feedbackPage(pathname: string): string | null {
  const path = pathname.split(/[?#]/)[0];
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  if (path === "/ticket" || path.startsWith("/ticket/")) return "/ticket/[code]";
  return path.slice(0, 200);
}
