# BUILD-GUIDE.md — How to build and establish the CBC School Management System

This guide tells you (1) what exists now, (2) what is missing, and (3) exactly how to establish each missing piece, in order.

---

## 1. What the scaffold gives you (verified)

The monorepo in this folder was built and checked on creation:

| Check | Result |
|---|---|
| `pnpm typecheck` (shared, api, web) | Pass |
| `pnpm test` | 23 tests pass (shared 9, api 12, web 2) |
| `pnpm lint` | Pass (0 warnings) |
| `pnpm build` | API bundle and web bundle build |
| Built API started and called | `GET /api/v1/health` → 200; `GET /api/v1/students` without token → 401 |
| Initial migration generated | `apps/api/drizzle/0000_*.sql` (11 tables) |

**Not verified here (no Docker/Postgres in the build environment):** applying the migration, `db:seed`, and a real login against PostgreSQL. Do these first on your machine (§3). Login/refresh logic is written but only wiring-level tested.

### What is implemented

- **Monorepo:** pnpm workspaces, strict TypeScript, ESLint, Prettier, CI workflow, PR template, Docker Compose (Postgres 16, Redis 7).
- **`packages/shared`:** role IDs, scope list, the full permission catalogue (`resource.action`), default role→permission grants, CBC defaults (8 performance levels, 7 competencies, 8 values), `scoreToLevel()` / `toPercent()` / `averagePoints()`, Zod schemas, shared API types.
- **`apps/api` (Express + TypeScript + Drizzle):**
  - Config validation, structured logging (pino, secrets redacted), request IDs, Helmet, CORS, error envelope per API spec.
  - Auth: login (bcrypt cost 12, lockout after 5 failures/15 min, timing-equalised unknown user), 15-min access JWT, rotating refresh tokens in an httpOnly cookie with reuse detection, logout, login rate limit, CSRF header check on cookie endpoints.
  - RBAC: `authenticate` loads *current* permissions from the DB on every request; `requirePermission()` is deny-by-default and exposes granted scopes.
  - Audit logging helper, `GET /me`, `GET /health`, `GET /health/ready`, and a reference `GET /students` route showing the module pattern.
  - DB schema + migration for identity/RBAC/audit and a minimal academic skeleton; seed script (permissions, roles, default grants, first Super Admin).
- **`apps/web` (React + Vite + Tailwind):** login, silent session restore, permission-driven sidebar, mobile drawer, `<Can>` component, placeholder pages for every module.
- **`docs/`:** all specifications plus this guide and ADRs.

---

## 2. Folder structure

```text
hsms/
├── package.json · pnpm-workspace.yaml · tsconfig.base.json
├── eslint.config.js · .prettierrc · .editorconfig · .gitignore
├── docker-compose.yml          # Postgres 16 + Redis 7
├── .env.example                # copy to .env
├── .github/
│   ├── workflows/ci.yml        # lint → typecheck → test → build
│   └── pull_request_template.md
├── docs/                       # specs, BUILD-GUIDE.md, adr/
├── packages/
│   └── shared/src/             # roles, scopes, permissions, cbc, schemas (+ tests)
└── apps/
    ├── api/
    │   ├── drizzle/            # generated SQL migrations (commit these)
    │   ├── drizzle.config.ts · tsup.config.ts · vitest.config.ts
    │   └── src/
    │       ├── server.ts · app.ts · router.ts · types.ts
    │       ├── config/env.ts
    │       ├── db/             # schema.ts, client.ts, migrate.ts, seed.ts
    │       ├── middleware/     # authenticate, permissions, validate, audit, error, requestId
    │       ├── utils/          # errors, logger
    │       └── modules/        # one folder per feature
    │           ├── auth/ me/ health/ students/   ← implemented (students = reference stub)
    │           └── guardians/ staff/ academics/ curriculum/ assessments/ attendance/
    │               report-forms/ fees/ expenses/ admissions/ timetable/ assignments/
    │               communication/ calendar/ discipline/ boarding/ houses/ medical/
    │               library/ transport/ inventory/ documents/ website/ reports/ audit-logs/
    │                                                      ← empty, to be built
    └── web/
        ├── index.html · vite.config.ts
        └── src/
            ├── main.tsx · App.tsx · index.css
            ├── lib/            # api.ts (token + refresh), auth.tsx (context, can())
            ├── layout/         # AppShell.tsx, nav.ts (+ test)
            ├── components/     # Can.tsx (add shared UI here)
            └── pages/          # Login, Dashboard, ComingSoon
```

When a module is built, it follows this shape:

```text
modules/<name>/
├── <name>.routes.ts     # HTTP only: guards, validation, envelope
├── <name>.service.ts    # business rules + SQL (applies scope here)
├── <name>.test.ts       # unit/integration tests
└── (schemas live in packages/shared so the web app reuses them)
```

---

## 3. Run it (first 30 minutes)

```bash
# prerequisites: Node 20+, pnpm 9 (corepack enable), Docker
cp .env.example .env            # then set JWT_SECRET and JWT_REFRESH_SECRET to long random strings
docker compose up -d            # Postgres + Redis
pnpm install
pnpm db:migrate                 # applies apps/api/drizzle/*.sql
pnpm db:seed                    # permissions, roles, default grants, first Super Admin
pnpm dev                        # web http://localhost:5173 · api http://localhost:4000
```

Generate secrets: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`

Verify it works end to end:
1. Open http://localhost:5173 and sign in with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`.
2. You should see the dashboard and only Dashboard + Settings in the sidebar (Super Admin has no learner/finance access by design).
3. `curl localhost:4000/api/v1/health/ready` → `{"status":"ready"}`.
4. Run `pnpm test`. All green.
5. Change the seeded admin password straight away (change-password endpoint is task P0-2 below).

If `db:migrate` or `db:seed` fails, fix that before building anything else. Those two commands are the part this scaffold could not run for you.

---

## 4. What is missing

### 4.1 Code (everything beyond Phase 0 foundation)

| Area | Missing | Spec |
|---|---|---|
| Auth completion | forgot/reset/change password, 2FA (TOTP/OTP), account activation (parents), forced password change screen | API §2, SECURITY §4 |
| Admin | users CRUD, roles and permission editor, audit-log viewer, settings | API §2, UI §5.13 |
| Academic setup | school profile, years/terms, school levels & grades, streams, pathways, departments, learning areas, strands, outcomes, class allocation | CBC §8, DB §3.2 |
| Learners & people | learners, guardians, staff, enrolments, imports, documents, promotion | DB §3.3 |
| Attendance | sessions + records, reports, absence notifications | DB §3.4 |
| CBC assessment | rating scales, score bands, assessments, targets, results, rubrics, competency/value ratings, review workflow, locking, flags, report forms (PDF) | CBC §3–§10, Addendum §5 |
| Parent/learner portal | child switcher, published results, attendance, fees, contact form | Addendum §6 |
| Finance | fee structures, invoices, payments, receipts, ledger, waivers, reports; then expenses/budgets | DB §3.6, Addendum §4 |
| Communication | announcements, messages, notifications (in-app → email → SMS), calendar | API §11 |
| Admissions | online applications, review workflow, convert to learner | Addendum §3 |
| Public website | CMS pages, news, gallery, events, contact form | Addendum §2 |
| Later modules | timetable, assignments, discipline, boarding, houses, medical, library, transport, inventory | Roadmap §7–8 |
| Platform | background jobs (BullMQ), file storage (S3/R2), PDF service, email/SMS adapters, backups | SECURITY §6, §13 |
| Frontend foundation | design system components (DataTable, forms, dialogs, toasts), data fetching layer (TanStack Query), route guards per permission, i18n setup | UI §4.1, §6 |
| Testing | DB-backed integration tests, generated authorisation matrix, Playwright E2E | TESTING §7–8 |
| DevOps | CI DB job, staging/production deploy, monitoring, backups | DEPLOYMENT, SECURITY §13 |

### 4.2 Documentation gaps and inconsistencies (fix before coding the affected module)

| # | Issue | Fix |
|---|---|---|
| D1 | **Permission naming differs.** `PERMISSIONS.md` uses `students.view`; `API-SPECIFICATION.md` uses `students.read`/`marks.enter`/`fees.payment.record`. The code follows `PERMISSIONS.md`. | Update the API spec's Permission columns to the `PERMISSIONS.md` names (or the reverse). One catalogue only: `packages/shared/src/permissions.ts` is the source of truth. |
| D2 | **Role lists differ.** `USER-ROLES.md` has School Admin, ICT Admin, Inventory Officer, Guest; the CBC docs add CBC Coordinator, Admissions Officer, Website Editor. The code includes all. | Add the three CBC roles to `USER-ROLES.md`; decide whether School Admin and Super Admin are both needed. |
| D3 | **`DATABASE-DESIGN.md` is still marks/grade based** (`marks`, `grading_scales`, `report_cards`). CBC uses levels, strands, competencies. | Replace §3.5 with `CBC-SPECIFICATION.md` §8; add admissions, expenses, website tables (Addendum §11). |
| D4 | **`USER-FLOWS.md` flows 5–6** describe marks/positions. | Replace with CBC workflow (CBC §10, Addendum §5). Add flows for online application and expense approval. |
| D5 | **`API-SPECIFICATION.md` §6** is marks/report-card based. | Rewrite for assessment targets, results, reviews, report forms; add `/public/*`, `/applications`, `/expenses`, `/website/*`. |
| D6 | **`UI-UX-SPECIFICATION.md`** lacks level-picker entry, progress profile, competency screens, public-site layouts, application wizard, CMS. | Add per Addendum §11. |
| D7 | **`SECURITY.md`** lacks public-form, applicant-data and photo-consent controls. | Add Addendum §8. |
| D8 | **`TESTING.md`** E2E list lacks admissions, review chain, public-site SEO/accessibility. | Add per Addendum §11. |
| D9 | **`ROADMAP.md`** phases don't reflect the principal's priority order. | Apply Addendum §9. |
| D10 | **`DEPLOYMENT.md`** omits Redis/worker, public-site hosting, cookie/domain requirements, backups of object storage. | See §7 below and update it. |
| D11 | **Terminology:** UI should say "learner"/"assessment"; DB/API use `student`/`mark` in places. | Decide once. Recommendation: keep `student` in code and DB, show "Learner" in the UI via i18n strings. |
| D12 | **`REQUIREMENTS.md` numbering** has overlapping FR ranges across versions. | Treat `REQUIREMENTS.md` FR ids as the only source; renumber SRS items. |
| D13 | **Unknowns from the school** (grade levels, report form, assessment weighting, ranking, day/boarding). | Resolve with the Principal using Addendum §10. Build to the defaults meanwhile. |

---

## 5. How to establish it: build order

Each step lists the work and its "done" test. Do them in order; don't start a step until the previous one is demoable.

### Phase 0 — Finish the foundation (≈ 1–2 weeks)

| ID | Task | Done when |
|---|---|---|
| P0-1 | Apply migration and seed on your machine (§3). | You can log in as the seeded admin. |
| P0-2 | `POST /auth/change-password` + forced-change screen when `must_change_password`. | Seeded admin is forced to set a new password. |
| P0-3 | Forgot/reset password (hashed single-use token, 30 min, generic responses). Email via a mail adapter (use Mailpit locally). | Reset email works; token reuse fails. |
| P0-4 | Users + roles admin: list/create/deactivate users, assign roles, role→permission editor, audit on each change. | Super Admin creates a teacher and assigns a role; change appears in audit log. |
| P0-5 | Audit-log viewer (`audit_logs.view`). | Filter by user/action/date. |
| P0-6 | DB-backed integration tests: spin a test DB (CI service already defined), run migrations, test login, lockout, refresh rotation and reuse revocation. | CI runs them green. |
| P0-7 | Generated authorisation test: for every route × role, assert allowed/forbidden from `DEFAULT_ROLE_GRANTS`. | Adding a route without a guard fails the test. |
| P0-8 | Web: TanStack Query, shared UI components (Button, Input, DataTable, Dialog, Toast, EmptyState, Skeleton), error boundary, 401 handling. | Login + one list page use them. |
| P0-9 | Husky + lint-staged, Dependabot, secret scanning. | Commit hooks run. |
| P0-10 | Deploy staging (§7) and verify login in the cloud. | Staging URL works over HTTPS. |

**Exit:** a user logs in, sees a menu limited by role, every request is logged and permission-checked, staging is live.

### Phase 1 — CBC academics (≈ 10–12 weeks)

Follow `ROADMAP.md` and `CBC-SPECIFICATION.md` §11, in this order. Each sprint is two weeks.

| Sprint | Build | Key tables (add to `schema.ts`) | Done when |
|---|---|---|---|
| S1 Setup | School profile; years & terms (one active); school levels & grades; streams/classes; pathways; departments; learning areas, strands, sub-strands (CSV import) | `school_levels`, `pathways`, `departments`, `learning_areas`, `strands`, `sub_strands`, `learning_outcomes`, `classes` | Admin configures a full school structure in the UI. |
| S1b CBC config | Rating scales, levels, score bands, competencies, values; seed defaults from `@hsms/shared` | `rating_scales`, `rating_levels`, `score_bands`, `competencies`, `values_catalogue` | Scales edit per grade band; defaults seeded; versioned for new terms. |
| S2 People | Staff records; class–learning-area–teacher allocation; accounts for staff | `staff`, `class_subjects` (allocations) | Teacher sees only allocated classes. |
| S3 Learners | Learner records, guardians, enrolment, subject selection, CSV import, documents, admission number generator | `students`, `guardians`, `student_guardians`, `enrolments`, `student_subjects`, `sequences` | Admit/import 500 learners; duplicates flagged. |
| S4 Attendance | Take attendance (mobile-first), reports, absence notification (in-app) | `attendance_sessions`, `attendance_records` | Teacher marks a class in ≤ 3 taps. |
| S5 Assessment | Assessments (mode level/marks/rubric), targets, result entry (grid + level picker), evidence upload, submit→review→approve→lock, unlock requests | `assessments`, `assessment_targets`, `assessment_results`, `rubrics`, `rubric_results`, `assessment_evidence`, `result_changes`, `assessment_reviews` | Full submit/review/lock flow with audit. |
| S6 Reporting | Term learning-area levels, competency/value ratings, support flags, progress profile, remarks + comment bank, report form PDF, approval, publish, parent notification | `term_learning_area_results`, `competency_ratings`, `value_ratings`, `learner_support_flags`, `report_forms`, `report_templates`, `comment_bank` | A class's report forms generate from the school's real template and match the school's manual results for a 100-learner sample. |
| Buffer | Principal/teacher dashboards, global search, exports, security pass | — | E1–E6 journeys pass. |

### Phase 2 — Parent portal and finance (≈ 6–8 weeks)

1. **Parent portal:** child switcher, published report forms, attendance, announcements, contact form. Guardian accounts activate via signed link + OTP.
2. **Finance:** fee categories/structures → invoices → payments (manual, idempotent) → receipts PDF → append-only ledger with reversals → waivers (Principal approves) → arrears/collection reports. Add expenses/budgets after.
3. Done when balances match the bursar's records to the shilling.

### Pilot → go-live → Phases 3–5

Pilot with real data for one term (UAT per `TESTING.md` §11), then go live at a term start. After that: public website + online admissions, timetable/assignments/communication, discipline/boarding/houses, library/transport/medical/inventory, then M-Pesa, SMS/WhatsApp, PWA.

---

## 6. Recipes you will repeat

### 6.1 Add a module (example: `academic-years`)

1. **Spec check:** find the FR ids and table definition in `REQUIREMENTS.md` / `DATABASE-DESIGN.md`. Check that the permission keys exist in `packages/shared/src/permissions.ts` (add and seed if not).
2. **Schema:** add tables to `apps/api/src/db/schema.ts`; run `pnpm db:generate`; read the generated SQL; run `pnpm db:migrate`. Commit the `drizzle/` files.
3. **Shared types:** add Zod schemas to `packages/shared/src/` (create/update inputs, list filters) and export them.
4. **Service:** `modules/academic-years/academic-years.service.ts` holds business rules and SQL. Wrap multi-step writes in `db.transaction`.
5. **Routes:** `academic-years.routes.ts`:
   ```ts
   router.post('/', requirePermission('academic.create'), validate(createYearSchema), async (req, res, next) => {
     try {
       const year = await service.create(req.principal!, req.body);
       await audit(req, { action: 'academic_year.create', resource: 'academic_year', resourceId: year.id, newValues: year });
       res.status(201).json({ data: year, meta: { request_id: req.requestId } });
     } catch (e) { next(e); }
   });
   ```
6. **Mount** in `router.ts`: `router.use('/academic-years', authed, academicYearsRouter);`
7. **Tests:** service rules (e.g. only one active year), route allowed/forbidden per role, validation errors.
8. **UI:** page under `apps/web/src/pages/`, add route and `nav.ts` entry with `anyOf` permissions; wrap actions in `<Can>`.
9. **Docs:** update API spec and DB design if anything changed. PR template checklist must be fully ticked.

### 6.2 Apply scope inside SQL (never filter after fetching)

```ts
// students.service.ts
export async function list(p: Principal, scopes: Scope[], q: ListQuery) {
  const filters: SQL[] = [isNull(students.deletedAt)];
  const scopeFilters: SQL[] = [];
  if (scopes.includes('SCHOOL') || scopes.includes('ACADEMIC')) scopeFilters.push(sql`true`);
  if (scopes.includes('ASSIGNED_CLASSES'))
    scopeFilters.push(inArray(enrolments.classId, teacherClassIds(p.userId)));   // subquery on class_subjects
  if (scopes.includes('OWN_CHILDREN'))
    scopeFilters.push(inArray(students.id, guardianChildIds(p.userId)));         // subquery on student_guardians
  if (scopes.includes('SELF')) scopeFilters.push(eq(students.userId, p.userId));
  filters.push(or(...scopeFilters)!);
  // ...apply q, pagination, return
}
```
Test every scope with a user who must NOT see a record (a different class, another family).

### 6.3 Publication gate (parents never see unpublished results)

Parent-facing queries must join on `status = 'published'` in SQL. Add a test per endpoint that an unpublished record returns nothing for `PARENT` and `STUDENT`.

### 6.4 Append-only tables

For `audit_logs`, `result_changes`, ledger tables: in production create a restricted DB role for the app that has `INSERT, SELECT` only on them. Add this in a migration (`REVOKE UPDATE, DELETE ...`) and test that an update fails.

### 6.5 Background jobs and PDFs

Add BullMQ (Redis is already in Compose) with a worker entry `apps/api/src/worker.ts`. Use jobs for report-form PDFs, bulk notifications and imports. API returns `202 { job_id }`; client polls `/jobs/:id`. Generate PDFs from HTML templates (Playwright/Puppeteer), store in object storage, return signed URLs.

### 6.6 File storage

Use an S3-compatible bucket (Cloudflare R2). Upload through presigned URLs; validate MIME/magic bytes and size; scan; store only keys in the `documents` table; download through a permission-checked endpoint that returns a ≤ 5-minute signed URL.

---

## 7. Deployment mapping (updates `DEPLOYMENT.md`)

| Piece | Where | Notes |
|---|---|---|
| Web (`apps/web`) | Vercel (build `pnpm --filter @hsms/web build`, output `apps/web/dist`) | Set `VITE_API_URL=/api/v1` |
| API (`apps/api`) | Railway/Render (build `pnpm --filter @hsms/api build`, start `node apps/api/dist/server.js`) | Needs `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGIN`, `NODE_ENV=production` |
| Database | Managed Postgres 16 with daily backups + PITR | Run `pnpm db:migrate` on each deploy (release command) |
| Redis | Managed Redis | Needed from the jobs/notifications step |
| Files | R2/S3 private bucket | Presigned URLs only |
| Public website | Same Vercel project (routes `/` public) or a separate Next.js/Astro app | See Addendum §2 |

**Cookie gotcha (important):** the refresh cookie is `SameSite=Strict` and scoped to `/api/v1/auth`. That only works when the browser sees the API as the **same site** as the web app. Do one of:
- proxy `/api/*` from the web domain to the API (Vercel rewrite), so everything is same-origin (recommended); or
- host both under one parent domain (`app.school.ke` and `api.school.ke`) and set the cookie `domain` accordingly.

Without this, login succeeds but the session will not refresh.

Before production: complete `SECURITY.md` §16 and `DEPLOYMENT.md` §12 checklists, change every default secret, and run a restore test.

---

## 8. Decisions made in the scaffold (change if you disagree)

| Decision | Why | Alternative |
|---|---|---|
| Drizzle ORM | Pure TypeScript, no binary engine downloads, SQL-first migrations | Prisma |
| `bcryptjs` (cost 12) | Pure JS, no native build issues; meets SECURITY.md ("argon2id or bcrypt ≥ 12") | Switch to `argon2` when your host supports native modules |
| Express 4 | Most mature, widest middleware support | Fastify, Express 5 |
| tsup to bundle the API (inlines `@hsms/shared`) | Shared package is TS source | Compile shared to JS |
| Permissions loaded from DB on every request | Role changes and deactivation apply immediately | Cache with short TTL once measured |
| Permission names follow `PERMISSIONS.md` (`.view`) | It is the document in your repo | Rename in shared package + seed |
| Super Admin has no learner/finance/medical grants | Matches USER-ROLES.md restriction | Grant explicitly if the school wants it |
| Default role grants are a starting point | Must be reviewed with the Principal | — |

---

## 9. Your first week

| Day | Do |
|---|---|
| 1 | Create the Git repo, push this folder, run §3, confirm login works. Fix anything that fails. |
| 2 | Open the Principal meeting list (Addendum §10). Ask for the real report form and assessment calendar. |
| 3 | Resolve doc inconsistencies D1–D3 (permission names, roles, CBC database design). |
| 4 | P0-2 and P0-3 (change/reset password). |
| 5 | P0-4 start (users and roles admin). Create issues for every row in §5 so progress is visible. |

---

## 10. Definition of done (every feature)

- Requirement id(s) referenced; acceptance criteria met
- Permission and scope enforced **server-side** and tested (allowed and forbidden)
- Audit entry for sensitive actions
- Unit + integration tests; E2E for critical flows
- Works at 360 px and by keyboard
- API spec / DB design / permissions docs updated
- No secrets or real learner data in Git
- Demoed to a school champion
