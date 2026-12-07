# ADR 0003: CBC rating scales, learning areas and report forms are configuration

**Status:** Accepted

**Context:** Kenya's CBC guidance, especially for Senior School, is still evolving, and schools differ in how they assess and report.

**Decision:** Performance levels, score-to-level bands, assessment types, weights, competencies, values and report templates are data, versioned per term, assigned per grade band. Seed defaults live in `packages/shared/src/cbc.ts` and must be confirmed by the school. A single shared function converts marks to levels.

**Consequences:** Guidance changes do not need a code release. Past report forms keep the scale version they were issued under. The school must confirm defaults before go-live.
