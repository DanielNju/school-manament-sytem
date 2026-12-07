# ADR 0002: Permissions are `resource.action` with scope, enforced server-side

**Status:** Accepted

**Context:** Parents, teachers, finance staff and administrators must see different data, including children's sensitive records.

**Decision:** Permission keys follow `resource.action` (catalogue in `packages/shared`). Each role grant carries a scope (e.g. `ASSIGNED_CLASSES`, `OWN_CHILDREN`). The API is deny-by-default, loads current permissions from the database on every request, and applies scope inside SQL queries. The frontend only hides UI as a convenience.

**Consequences:** Role changes apply immediately. Every list endpoint needs scope-aware queries and a "must NOT see" test. The permission catalogue is the single source of truth; documents must follow it.
