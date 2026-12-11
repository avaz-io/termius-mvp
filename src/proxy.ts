import { NextResponse, type NextRequest } from "next/server";

// Fast path: a visit to /admin or /admin/stats without the staff cookie goes straight to the
// passcode form. This only checks that the cookie exists; the page and every
// server action verify it properly (requireAdmin in src/lib/admin-auth.ts).
export function proxy(request: NextRequest) {
  if (request.method !== "GET") return NextResponse.next();
  if (request.cookies.has("termius_admin")) return NextResponse.next();
  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = {
  matcher: ["/admin", "/admin/stats"],
};
