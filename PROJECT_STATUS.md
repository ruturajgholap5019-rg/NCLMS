# NCLMS — Project Status

**Current Phase:** Phase 6.5 authentication and integration acceptance; Phase 7 has not started.<br>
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
| 3. Identity & Tenancy | Yes | Yes | Identity mapping, university governance and college/provider isolation pass | Nest HTTP guards tested with controlled test-only auth; Supabase auth not verified | No |
| 4. Student Registry | Yes | Yes | Registration, identifiers, verification, bulk import and merge pass | Authenticated registry route checks pass; no student self-service endpoint exists | No |
| 5. Academic Structure & Courses | Yes | Yes | Academic structure, proposals, approvals and offerings pass | No | No |
| 6. Course Basket & Enrolment | Yes | Yes | Basket, selection, credit/timetable rejection, waitlist and batch pass | No | No |
| 7. Learning Delivery & Attendance | No | No | No | No | No |
| 8–13. Later phases | Pending | No | No | No | No |

## Database Integration Status

- `database/prisma/schema.prisma` validates and Prisma Client v6.19.3 generates successfully.
- The reviewed initial migration (`20261215000000_initial_schema`) was applied only to local, disposable `nclms_dev`. `prisma migrate status` confirms the database is up to date. No destructive migration statements were run.
- `corepack pnpm db:integration` runs opt-in service/database and authenticated Nest HTTP integration suites against PostgreSQL with synthetic records. It exercises institution/membership relations, identity resolution, university governance, cross-college/provider rejection, role permissions, invalid/missing identities and tenant context, manipulated URL scopes, student registry routes, bulk import, academic structure, course approval, basket eligibility, credit/timetable rules, waitlists and batch allocation. The fixtures remain in `nclms_dev`; they contain no real student data.
- Student merge now locks both source and target in stable ID order inside a transaction, checks both records belong to the active institution, rejects colliding identifiers explicitly, transfers every `StudentIdentifier` and `StudentEnrolment` reference, preserves each enrolment ID (and its attached course/history records), keeps the source record and original NCLMS ID/user mapping with `mergedIntoStudentId`, and writes a detailed append-only audit event in the same transaction. Same-target retries are idempotent, opposing/concurrent attempts serialize on the row locks, and an audit failure rolls back the entire merge.
- The current Prisma schema has only two direct Student relations: `StudentIdentifier` and `StudentEnrolment`. Course enrolments remain attached through the preserved enrolment IDs. Attendance, assessment, activity-log, credit-ledger, and document models are not present yet, so there are no such relations to move or verify in this milestone.
- The integration test exposed a real implementation defect: course offering creation dropped the submitted `scheduleSlot` and `requiresApproval` fields. The service now persists both, and timetable-conflict coverage passes against PostgreSQL.
- The authenticated tests create a Nest app and make HTTP requests through the real guards/controllers, overriding `AUTH_PROVIDER` only in the test module with a controlled in-memory token map. The production module still binds `SupabaseAuthProvider`; no test provider is registered in production. These are authenticated API integration tests, not full browser E2E, and do not verify Supabase token validation.
- There is no student self-service profile endpoint and no evaluator/assessment API enforcing `Batch.evaluatorUserId` assignment. Current tests verify that students/evaluators cannot use administrative registry/course routes and cannot cross tenant boundaries; they cannot prove self-record or assigned-course behavior that is not implemented. This remains an acceptance gap.

## Validation Results

Commands used the pinned pnpm version. Credentials are kept in ignored `.env` and are not printed in output.

- `corepack pnpm lint` and `corepack pnpm typecheck` — passed across workspaces; database lint/typecheck validate Prisma.
- `corepack pnpm test` — **47 passed, 2 skipped**. API: 34 passed, with the two opt-in integration suites skipped by the default runner; worker: 2; web: 4; UI: 1; validation: 6. `contracts` and `types` have no unit tests.
- `corepack pnpm db:integration` — **2 suites and 2 integration tests passed** against local `nclms_dev`, including HTTP auth/tenant checks and merge success, duplicate-identifier rejection, idempotent/concurrent retries, and rollback on injected audit failure.
- `corepack pnpm build` — passed across workspaces, including Prisma Client generation and the Next.js production build.
- `corepack pnpm db:validate` and `corepack pnpm db:generate` — passed.
- `corepack pnpm --filter @nclms/database exec prisma migrate deploy --schema=prisma/schema.prisma` — applied the single reviewed migration to `nclms_dev`; `prisma migrate status` reports the schema up to date.
- API using actual PostgreSQL: `/api/v1/health/live` HTTP 200; `/api/v1/health/ready` HTTP 200 with `config: up`, `database: up`.
- API using an unreachable synthetic database URL: liveness HTTP 200; readiness HTTP 503 with `database: down`. Ctrl+C stopped the local server and closed its listener. Root `pnpm dev:api` was verified to load ignored `.env` and report database readiness up.
- One agent-managed watch rebuild during source edits hit Windows `taskkill` access denied while Nest CLI tried to replace its child process. A fresh API start worked and Ctrl+C closed the listener; hot reload should be rechecked in the user's interactive shell if this recurs.
- The earlier Prisma `EPERM` was caused by stale Node PID 22360 holding `query_engine-windows.dll.node` open. The DLL was writable and not read-only. Stopping that stale process resolved generation without deleting dependencies or generated files.

## Blockers and Next Actions

1. Decide and implement the student self-service route with ownership checks before claiming student self-access verification.
2. Implement an evaluator/assessment route that checks assigned batches/courses before claiming evaluator assignment isolation.
3. Configure Supabase only if live provider-token verification is required; no external service or credentials were provisioned.
4. The outbox worker remains a PostgreSQL-outbox-shaped lifecycle stub: it normalizes a polling interval and starts/stops a timer, but does not read/claim/dispatch/retry/complete events, persist leases, or handle failures. Redis/BullMQ are not needed for the current design; worker processing does not block Phase 7 attendance core work.
5. Recheck the one Windows Nest watch-restart `taskkill` access-denied event in a normal interactive development session.
6. Keep Phase 7 paused until the self-service/evaluator access acceptance gaps are resolved or explicitly descoped.

**Production readiness:** Not claimed. Selected Phase 3–6 workflows are service/database integrated; authenticated Nest HTTP access is verified with a test-only provider. Full browser E2E, live Supabase auth, student self-service authorization, evaluator assignment enforcement, accessibility, operational security, and production hardening remain open.
