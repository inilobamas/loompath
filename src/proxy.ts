import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const OPEN = ["/member/masuk", "/member/daftar", "/member/verifikasi-email"];

/**
 * Optimistic gate only: redirects visitors without a session cookie to login.
 * The Go API remains the real authority (it validates the JWT and role).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (OPEN.some((p) => pathname === p)) return NextResponse.next();
  if (!request.cookies.has("lp_session")) {
    const url = request.nextUrl.clone();
    url.pathname = "/member/masuk";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/member/:path*"] };
