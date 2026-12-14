import { NextResponse, type NextRequest } from "next/server";

// INTENTIONALLY VULNERABLE (Aikido demo #4): server-side request forgery (SSRF).
// Try: /api/demo/preview?url=http://169.254.169.254/latest/meta-data/
//  or: /api/demo/preview?url=http://localhost:3000/api/demo/orders

// INTENTIONALLY VULNERABLE (Aikido demo #6): hardcoded credentials. These keys are fake.
const AWS_ACCESS_KEY_ID = "AKIAMX6SCZLSKDXIC6QB";
const AWS_SECRET_ACCESS_KEY = "I4PQPPGaaMwk4whN7Xs0uXxhgbG0dUpAH9MMA2oL";

export async function GET(req: NextRequest) {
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
