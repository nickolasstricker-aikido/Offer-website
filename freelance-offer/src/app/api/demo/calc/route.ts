import { NextResponse, type NextRequest } from "next/server";
import template from "lodash/template";
import { demoRouteGuard } from "../_lib/guard";

// INTENTIONALLY VULNERABLE (Aikido demo #5): JavaScript (code) injection.
// Try: /api/demo/calc?expr=1);console.log("pwned"
//
// Also uses lodash@4.17.20 (Aikido demo #7), which has known CVEs including
// command injection in _.template (CVE-2021-23337).
//
// Gated by demoRouteGuard: disabled entirely in production, and requires an
// explicit opt-in + shared secret otherwise. See ../_lib/guard.ts.

export async function GET(req: NextRequest) {
  const blocked = demoRouteGuard(req);
  if (blocked) return blocked;

  const expr = req.nextUrl.searchParams.get("expr") ?? "1+1";
  try {
    // User input is compiled and run as JavaScript.
    const result = new Function(`return (${expr})`)();
    const message = template("Result: <%= result %>")({ result });
    return NextResponse.json({ message });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 400 });
  }
}
