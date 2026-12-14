import { NextResponse, type NextRequest } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { demoRouteGuard } from "../_lib/guard";

// INTENTIONALLY VULNERABLE (Aikido demo #3): path traversal.
// Try: /api/demo/download?file=../../../../../../etc/passwd
//
// Gated by demoRouteGuard: disabled entirely in production, and requires an
// explicit opt-in + shared secret otherwise. See ../_lib/guard.ts.

const RESOURCES_DIR = path.join(process.cwd(), "public", "resources");

export async function GET(req: NextRequest) {
  const blocked = demoRouteGuard(req);
  if (blocked) return blocked;

  const file = req.nextUrl.searchParams.get("file") ?? "";
  try {
    // The file name is never checked, so "../" walks out of the resources folder.
    const content = await readFile(path.join(RESOURCES_DIR, file));
    return new NextResponse(content);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 404 });
  }
}
