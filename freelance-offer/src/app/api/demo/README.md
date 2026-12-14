# Intentionally vulnerable demo routes (Aikido Zen demo)

Every route in this folder is vulnerable on purpose, so Aikido code scanning (SAST, secrets)
and Zen Firewall (runtime) have something to find. **Never deploy this folder to production.**

| # | Issue | Route / file | Found by |
|---|-------|--------------|----------|
| 1 | SQL injection | `GET /api/demo/orders?email=` | SAST + Zen |
| 2 | Shell (command) injection | `GET /api/demo/ping?host=` | SAST + Zen |
| 3 | Path traversal | `GET /api/demo/download?file=` | SAST + Zen |
| 4 | SSRF | `GET /api/demo/preview?url=` | SAST + Zen |
| 5 | JavaScript (code) injection | `GET /api/demo/calc?expr=` | SAST + Zen |
| 6 | Hardcoded AWS credentials | `src/app/api/demo/preview/route.ts` | Secrets scanning |
| 7 | Vulnerable dependency (`lodash@4.17.20`) | `package.json` | SCA (open-source dependencies) |

Run the attacks with `bash scripts/zen-attacks.sh` against `npm run start:zen`.
