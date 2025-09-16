import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  try {
    const url = new URL(req.url);
    // Read client hints from localStorage via query only on first nav from home is not possible,
    // so we preserve a cookie from prior visits in this middleware if present.
    // Pull values from cookies (written by client script below if set).
    const emailCookie = req.cookies.get("demo-email");
    const roleCookie = req.cookies.get("demo-role");
    if (emailCookie?.value) res.headers.set("x-user-email", emailCookie.value);
    if (roleCookie?.value) res.headers.set("x-user-role", roleCookie.value);
  } catch {}
  return res;
}

export const config = {
  matcher: ["/buyers/:path*", "/api/:path*"],
};
