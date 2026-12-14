#!/usr/bin/env bash
# Fires one attack at each intentionally vulnerable route in src/app/api/demo/.
# Start the app first with `npm run start:zen`, then run: bash scripts/zen-attacks.sh [base-url]
BASE="${1:-http://localhost:3000}"

hit() {
  echo "== $1"
  curl -s -o /dev/null -w "HTTP %{http_code}\n" -G "$BASE$2" --data-urlencode "$3"
}

hit "1. SQL injection"       /api/demo/orders   "email=' OR 1=1 --"
hit "2. Shell injection"     /api/demo/ping     "host=localhost; cat /etc/passwd"
hit "3. Path traversal"      /api/demo/download "file=../../../../../../../../etc/passwd"
hit "4. SSRF"                /api/demo/preview  "url=http://169.254.169.254/latest/meta-data/"
hit "5. JavaScript injection" /api/demo/calc    'expr=1);console.log("pwned"'
