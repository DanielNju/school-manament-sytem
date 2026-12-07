# ADR 0001: Stack and tooling

**Status:** Accepted

**Context:** Single developer or small team, school deployment, low-end devices, need for strict typing and low operational burden.

**Decision:** pnpm monorepo; React + Vite + Tailwind; Express 4 + TypeScript; PostgreSQL 16 with Drizzle ORM (SQL migrations committed); Zod schemas shared between API and web; Vitest/Supertest/Playwright; bcryptjs for password hashing; tsup to bundle the API.

**Consequences:** One language end to end and shared validation. Drizzle avoids a native query engine. bcryptjs is slower than native hashing but acceptable for this load; revisit if login latency becomes a concern.
