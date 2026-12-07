# High School Management System (HSMS)
# Build instructions for the target stack:
# React + Vite + TypeScript frontend | Node.js + Express + TypeScript backend | PostgreSQL 16

## Prerequisites

- Node.js >= 18
- pnpm >= 8
- PostgreSQL 16 (or Docker)
- Redis (for caching/sessions)

## Quick Start (Docker)

```bash
# Clone and enter the project
cd school-manament-sytem

# Copy environment file
cp .env.example .env
# Edit .env with your secrets (JWT_SECRET, DATABASE_URL, etc.)

# Start all services
docker compose up -d

# Run migrations
pnpm db:migrate

# Seed default data
pnpm db:seed

# Start development servers
pnpm dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000
- Database: localhost:5432

## Manual Setup (No Docker)

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set at minimum:
- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — random string (min 32 chars)
- `JWT_REFRESH_SECRET` — random string (min 32 chars)

### 3. Set up the database

```bash
# Create the database
createdb hsms

# Run schema migrations
pnpm db:migrate

# Seed roles and permissions
pnpm db:seed
```

### 4. Start development

```bash
# Start both frontend and backend
pnpm dev

# Or start individually
pnpm --filter api dev    # backend on :4000
pnpm --filter web dev    # frontend on :5173
```

## Project Structure

```
school-manament-sytem/
├── apps/
│   ├── web/                 # React + Vite + TypeScript frontend
│   │   ├── src/
│   │   │   ├── components/    # Shared UI components
│   │   │   ├── pages/         # Route page components
│   │   │   ├── hooks/         # Custom React hooks
│   │   │   ├── services/      # API service layer
│   │   │   ├── types/         # TypeScript types
│   │   │   ├── utils/         # Utility functions
│   │   │   ├── lib/           # Third-party lib setup (api client, auth)
│   │   │   └── features/      # Feature-based modules
│   │   │       ├── auth/        # Login, auth pages
│   │   │       ├── dashboard/   # Role-based dashboards
│   │   │       ├── students/    # Student management
│   │   │       ├── academics/   # Classes, subjects, terms
│   │   │       ├── marks/       # Marks entry, results
│   │   │       ├── attendance/  # Attendance tracking
│   │   │       ├── fees/        # Fee structures, payments
│   │   │       ├── finance/     # Expenses, budgets
│   │   │       ├── staff/       # Staff records
│   │   │       ├── guardians/   # Parent/guardian records
│   │   │       ├── reports/     # Report generation
│   │   │       ├── public/      # Public website pages
│   │   │       └── public/      # Public website pages
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── vite.config.ts
│   └── api/                 # Express + TypeScript backend
│       ├── src/
│       │   ├── index.ts       # App entry point
│       │   ├── config.ts      # Environment config
│       │   ├── middleware/    # Auth, permission middleware
│       │   ├── modules/       # Feature route modules
│       │   │   ├── auth/
│       │   │   ├── students/
│       │   │   ├── academics/
│       │   │   ├── marks/
│       │   │   ├── attendance/
│       │   │   ├── fees/
│       │   │   ├── finance/
│       │   │   ├── staff/
│       │   │   └── guardians/
│       │   ├── db/            # Database layer
│       │   │   ├── schema.sql # PostgreSQL schema
│       │   │   ├── migrate.ts # Migration runner
│       │   │   ├── seed.ts    # Seed script
│       │   │   └── migrations/
│       │   └── jobs/          # Background jobs (reports, notifications)
│       ├── package.json
│       ├── tsconfig.json
│       └── Dockerfile
├── packages/
│   └── shared/                # Shared types, Zod schemas, permission keys
│       ├── src/
│       │   ├── index.ts
│       │   ├── types.ts       # Shared TypeScript types
│       │   ├── schema.ts      # Zod validation schemas
│       │   └── permissions.ts # Permission key constants
│       ├── package.json
│       └── tsconfig.json
├── docs/                      # Specification documents (REQUIREMENTS, DATABASE-DESIGN, etc.)
├── docker-compose.yml         # Local development services
├── .env.example               # Environment variable template
├── package.json               # Root workspace config
└── README.md
```

## What Already Exists (Legacy PHP Implementation)

The original `slms.html`, `slms.css`, `slms.js`, `slms.php`, `payment.php`, and `parse_pdf.py`
files are a working PHP/MySQL implementation. They remain in the repo as a reference and
can be run independently on a LAMP stack. The new TypeScript stack above is the target
production architecture described in `docs/`.

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Start frontend + backend in dev mode |
| `pnpm build` | Build all packages for production |
| `pnpm db:migrate` | Run PostgreSQL schema migrations |
| `pnpm db:seed` | Seed roles, permissions, default data |
| `pnpm lint` | Run ESLint on all packages |
| `pnpm typecheck` | Run TypeScript type checking |
| `pnpm test` | Run test suites |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Access token signing secret |
| `JWT_REFRESH_SECRET` | Yes | Refresh token signing secret |
| `PORT` | No | API port (default 4000) |
| `CORS_ORIGIN` | No | Frontend URL for CORS |
| `REDIS_URL` | No | Redis connection string |

## Next Steps

1. Implement full auth (login, register, JWT issue/verify, refresh rotation)
2. Connect API routes to PostgreSQL using `pg` client
3. Implement all feature modules (students, academics, marks, attendance, fees, etc.)
4. Add permission middleware to every route
5. Connect frontend to API with TanStack Query
6. Add PDF report generation and M-Pesa integration (Phase 2)
