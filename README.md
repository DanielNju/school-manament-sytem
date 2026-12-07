# CBC School Management System (HSMS)

A modern, secure, mobile-friendly school management platform for a Kenyan CBC school: learner records, CBC assessment and report forms, attendance, fees, parent portal, communication, admissions and a public website.

## Quick start

```bash
cp .env.example .env          # set JWT_SECRET and JWT_REFRESH_SECRET
docker compose up -d          # Postgres + Redis
pnpm install
pnpm db:migrate && pnpm db:seed
pnpm dev                      # web :5173, api :4000
```

Then sign in with the seeded admin from `.env` and change the password.

## Commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Run API and web |
| `pnpm test` | All tests |
| `pnpm lint` · `pnpm typecheck` · `pnpm build` | Quality gates (also run in CI) |
| `pnpm db:generate` | Generate a migration after editing `apps/api/src/db/schema.ts` |
| `pnpm db:migrate` · `pnpm db:seed` | Apply migrations · seed roles/permissions/admin |

## Where to read next

- **`docs/BUILD-GUIDE.md`** — what exists, what is missing, and the step-by-step build order
- `docs/README.md` — map of all specifications
- `docs/CBC-SPECIFICATION.md` — CBC assessment model and requirements
