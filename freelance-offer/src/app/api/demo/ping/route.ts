import { NextResponse, type NextRequest } from "next/server";
import { exec } from "child_process";

// INTENTIONALLY VULNERABLE (Aikido demo #2): shell (command) injection.
// Try: /api/demo/ping?host=example.com;cat /etc/passwd

export async function GET(req: NextRequest) {
  const host = req.nextUrl.searchParams.get("host") ?? "localhost";
  const output = await new Promise<string>((resolve) => {
    // User input goes straight into a shell command.
    exec(`ping -c 1 ${host}`, (error, stdout, stderr) => resolve(stdout || stderr || String(error)));
  });
  return NextResponse.json({ output });
}
