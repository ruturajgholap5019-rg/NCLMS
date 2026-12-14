# NCLMS — Project Status

**Current Phase:** Database integration verification; Phase 7 has not started.<br>
**Last Updated:** 2026-12-15

## Product and Architecture

NCLMS is a multi-institution academic credit and learning management platform for academic authorities, colleges, approved external providers, evaluators, and students. Its intended modular-monolith architecture uses Next.js, NestJS, PostgreSQL/Prisma, shared TypeScript packages, and a PostgreSQL outbox worker. Academic policies and approval authority remain institutionally configured; NCLMS does not replace official ABC/APAAR/NAD or degree-awarding systems.

## Repository and Environment

- The clean initial repository baseline is `c39f4e4`; database preparation is committed as `97fa72a` on `master`.
- `pnpm@10.34.10` is pinned. Frozen lockfile validation passed across all 10 workspaces.
- `.env` and `.env.*` (except `.env.example`), dependencies, generated output, and build/test artifacts are excluded from Git. The local `.env` contains a randomly generated, local-only PostgreSQL credential and is ignored by Git.
- PostgreSQL Community 18.7 is installed through the official EDB Windows installer. The `postgresql-x64-18` service is running on `127.0.0.1:5432`; the disposable `nclms_dev` database is available.
- Docker/Podman are not installed. No managed Supabase project or external credentials were provisioned. Supabase token verification remains unavailable because `SUPABASE_URL` and `SUPABASE_ANON_KEY` are not configured.
- `pnpm dev:api` loads the ignored root `.env` for the API process. The worker remains a Phase 1 outbox polling stub and does not connect to PostgreSQL.

## Phase Implementation and Verification

“Implemented” means code exists for planned scope; it does not imply full integration, end-to-end acceptance, or production readiness.

| Phase | Implemented | Unit tested | Database integrated | End-to-end verified | Production ready |
|---|---|---|---|---|---|
| 0. Discovery & Architecture | Yes | N/A | N/A | Plan/ADR review only | No |
| 1. Engineering Foundation | Yes | Yes; validation/build pass | Prisma schema and health query verified | API health only | No |
| 2. Design System & Portals | Yes | UI tests/build pass | N/A | Route smoke only; no full user journey | No; accessibility audit pending |
| 3. Identity & Tenancy | Yes | Yes | Identity mapping, university governance and college isolation pass | No; Supabase token/HTTP auth not verified | No |
| 4. Student Registry | Yes | Yes | Registration, generated IDs, identifiers, verification and tenant list pass; import/merge pending | No | No |
| 5. Academic Structure & Courses | Yes | Yes | Academic structure, proposals, approvals and offerings pass | No | No |
| 6. Course Basket & Enrolment | Yes | Yes | Basket, selection, credit/timetable rejection, waitlist and batch pass | No | No |
| 7. Learning Delivery & Attendance | No | No | No | No | No |
| 8–13. Later phases | Pending | No | No | No | No |

## Database Integration Status

- `database/prisma/schema.prisma` validates and Prisma Client v6.19.3 generates successfully.
- The reviewed initial migration (`20261215000000_initial_schema`) was applied only to local, disposable `nclms_dev`. `prisma migrate status` confirms the database is up to date. No destructive migration statements were run.
- `corepack pnpm db:integration` runs an opt-in PostgreSQL integration test with synthetic records. It exercises institution and membership relations, identity resolution, university-to-college governance, cross-college rejection, student registration and identifier persistence, academic structure, course approval, basket eligibility, credit caps, timetable conflicts, waitlisting, batch allocation and database uniqueness. The generated synthetic records remain in `nclms_dev`; they contain no real student data.
- The integration test exposed a real implementation defect: course offering creation dropped the submitted `scheduleSlot` and `requiresApproval` fields. The service now persists both, and timetable-conflict coverage passes against PostgreSQL.
- This is service-to-database integration verification, not full HTTP/browser E2E. Bulk import/merge, Supabase token verification, and authenticated HTTP journeys remain unverified.

## Validation Results

Commands used the pinned pnpm version. Credentials are kept in ignored `.env` and are not printed in output.

- `corepack pnpm lint` and `corepack pnpm typecheck` — passed across workspaces; database lint/typecheck validate Prisma.
- `corepack pnpm test` — **47 passed, 1 skipped**. API: 34 passed and the opt-in DB integration test skipped in the default run; worker: 2; web: 4; UI: 1; validation: 6. `contracts` and `types` have no unit tests.
- `corepack pnpm db:integration` — passed twice after the offering-field fix (one integration test with multiple assertions) against `127.0.0.1/nclms_dev`.
- `corepack pnpm build` — passed across workspaces, including Prisma Client generation and the Next.js production build.
- `corepack pnpm db:validate` and `corepack pnpm db:generate` — passed.
- `corepack pnpm --filter @nclms/database exec prisma migrate deploy --schema=prisma/schema.prisma` — applied the single reviewed migration to `nclms_dev`; `prisma migrate status` reports the schema up to date.
- API using actual PostgreSQL: `/api/v1/health/live` HTTP 200; `/api/v1/health/ready` HTTP 200 with `config: up`, `database: up`.
- API using an unreachable synthetic database URL: liveness HTTP 200; readiness HTTP 503 with `database: down`. Ctrl+C stopped the local server and closed its listener. Root `pnpm dev:api` was verified to load ignored `.env` and report database readiness up.
- One agent-managed watch rebuild during source edits hit Windows `taskkill` access denied while Nest CLI tried to replace its child process. A fresh API start worked and Ctrl+C closed the listener; hot reload should be rechecked in the user's interactive shell if this recurs.
- The earlier Prisma `EPERM` was caused by stale Node PID 22360 holding `query_engine-windows.dll.node` open. The DLL was writable and not read-only. Stopping that stale process resolved generation without deleting dependencies or generated files.

## Blockers and Next Actions

1. Extend PostgreSQL integration coverage to bulk student import/merge and authenticated HTTP journeys.
2. Configure Supabase only if live provider-token verification is required; no external service or credentials were provisioned.
3. Wire the outbox worker to PostgreSQL before relying on asynchronous processing.
4. Recheck the one Windows Nest watch-restart `taskkill` access-denied event in a normal interactive development session.
5. Keep Phase 7 paused until the remaining Phase 3–6 integration gaps are reviewed and accepted.

**Production readiness:** Not claimed. Selected Phase 3–6 service workflows are database-integrated and verified against disposable synthetic data. HTTP/browser E2E, live authentication, remaining registry workflows, accessibility, operational security, and production hardening remain open.
