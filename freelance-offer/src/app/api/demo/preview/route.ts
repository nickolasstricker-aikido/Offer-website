import { NextResponse, type NextRequest } from "next/server";
import { demoRouteGuard } from "../_lib/guard";

// INTENTIONALLY VULNERABLE (Aikido demo #4): server-side request forgery (SSRF).
// Try: /api/demo/preview?url=http://169.254.169.254/latest/meta-data/
//  or: /api/demo/preview?url=http://localhost:3000/api/demo/orders
//
// Gated by demoRouteGuard: disabled entirely in production, and requires an
// explicit opt-in + shared secret otherwise. See ../_lib/guard.ts.

// INTENTIONALLY VULNERABLE (Aikido demo #6): hardcoded credentials.
// Previously hardcoded fake keys were here for the secrets-scanning demo;
// they are now sourced from env vars (unset by default) so nothing
// credential-shaped ships in the repo or build artifact.
const AWS_ACCESS_KEY_ID = process.env.ZEN_DEMO_AWS_ACCESS_KEY_ID ?? "";
const AWS_SECRET_ACCESS_KEY = process.env.ZEN_DEMO_AWS_SECRET_ACCESS_KEY ?? "";

export async function GET(req: NextRequest) {
  const blocked = demoRouteGuard(req);
  if (blocked) return blocked;

  const url = req.nextUrl.searchParams.get("url") ?? "";
  try {
    // The server fetches any URL the visitor gives it, including internal addresses.
    const res = await fetch(url, {
      headers: { "x-aws-key": AWS_ACCESS_KEY_ID, "x-aws-secret": AWS_SECRET_ACCESS_KEY },
    });
    const body = await res.text();
    return NextResponse.json({ status: res.status, preview: body.slice(0, 500) });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 502 });
  }
}
