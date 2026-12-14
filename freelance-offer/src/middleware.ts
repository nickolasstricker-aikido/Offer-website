import { NextResponse, type NextRequest } from "next/server";

/**
 * /api/demo/* hosts an INTENTIONALLY VULNERABLE attack lab used to exercise
 * Aikido Zen locally (see src/app/api/demo/README.md). It must never be
 * reachable in a production deployment.
 *
 * This middleware runs before any route module is loaded, so in production
 * it short-circuits the request with a 404 without ever executing the
 * vulnerable handler code (command exec, dynamic eval, unauthenticated
 * fetch, etc.). Each handler also re-checks this via demoRouteGuard as
 * defense in depth.
 */
export function middleware(req: NextRequest) {
  if (process.env.NODE_ENV === "production" && req.nextUrl.pathname.startsWith("/api/demo")) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/api/demo/:path*",
};
