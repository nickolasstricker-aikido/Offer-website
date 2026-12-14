import { NextResponse, type NextRequest } from "next/server";

/**
 * Every route under /api/demo/* is INTENTIONALLY VULNERABLE (see ../README.md).
 * It exists only so Aikido Zen has something to catch in a local demo.
 *
 * It must never be reachable in a production deployment, and even outside
 * production it must never be reachable by an anonymous caller. This guard
 * enforces both:
 *
 *   1. Hard-blocks the route whenever NODE_ENV === "production", regardless
 *      of any other configuration (fixes "demo routes shipped in prod").
 *   2. Outside production, requires an explicit opt-in
 *      (ZEN_DEMO_ENABLED=true) AND a shared secret
 *      (ZEN_DEMO_TOKEN, sent as the "x-zen-demo-token" header) so the
 *      vulnerable endpoints can't be hit by anyone who merely guesses the
 *      path.
 *
 * Callers should invoke this first thing in every demo route handler and
 * return immediately if it yields a response.
 */
export function demoRouteGuard(req: NextRequest): NextResponse | null {
  const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

  if (process.env.NODE_ENV === "production") {
    return notFound();
  }

  const enabled = process.env.ZEN_DEMO_ENABLED === "true";
  const expectedToken = process.env.ZEN_DEMO_TOKEN;
  const providedToken = req.headers.get("x-zen-demo-token");

  if (!enabled || !expectedToken || providedToken !== expectedToken) {
    return notFound();
  }

  return null;
}
