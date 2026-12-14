import { NextResponse, type NextRequest } from "next/server";

// INTENTIONALLY VULNERABLE (Aikido demo #1): SQL injection.
// Try: /api/demo/orders?email=' OR 1=1 --

// Loaded through process.getBuiltinModule so webpack leaves it alone and Zen's hook applies.
// (@types/node 20 has no node:sqlite types, hence the small local type.)
type Database = {
  exec(sql: string): void;
  prepare(sql: string): { all(): unknown[] };
};
const { DatabaseSync } = process.getBuiltinModule("node:sqlite") as {
  DatabaseSync: new (path: string) => Database;
};

let db: Database | undefined;

function getDb() {
  if (!db) {
    db = new DatabaseSync(":memory:");
    db.exec(`
      CREATE TABLE orders (id INTEGER PRIMARY KEY, email TEXT, product TEXT, amount INTEGER);
      INSERT INTO orders (email, product, amount) VALUES
        ('alice@example.com', '48-Hour Blueprint', 497),
        ('bob@example.com', 'Revenue Audit', 1497),
        ('carol@example.com', 'Infrastructure Checklist', 0);
    `);
  }
  return db;
}

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email") ?? "";
  // User input is concatenated straight into the query.
  const rows = getDb().prepare(`SELECT * FROM orders WHERE email = '${email}'`).all();
  return NextResponse.json({ rows });
}
