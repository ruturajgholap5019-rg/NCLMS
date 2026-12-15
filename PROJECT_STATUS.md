# NCLMS — Project Status

**Current Phase:** Phase 11 — Reports & Notifications is implemented and verified through unit, PostgreSQL, authenticated HTTP, build, migration, and route-build gates. Phase 12 — Hardening & Pilot is next.<br>
**Last Updated:** 2026-12-15

## Product and Architecture

NCLMS is a multi-institution academic credit and learning management platform for academic authorities, colleges, approved external providers, evaluators, and students. Its intended modular-monolith architecture uses Next.js, NestJS, PostgreSQL/Prisma, shared TypeScript packages, and a PostgreSQL outbox worker. Academic policies and approval authority remain institutionally configured; NCLMS does not replace official ABC/APAAR/NAD or degree-awarding systems.

## Repository and Environment

- The clean initial repository baseline is `c39f4e4`; database preparation is committed as `97fa72a` on `master`.
- `pnpm@10.34.10` is pinned. Frozen lockfile validation passed across all 10 workspaces.
- `.env` and `.env.*` (except `.env.example`), dependencies, generated output, and build/test artifacts are excluded from Git. The local `.env` contains a randomly generated, local-only PostgreSQL credential and is ignored by Git.
- PostgreSQL Community 18.7 is installed through the official EDB Windows installer. The `postgresql-x64-18` service is running on `127.0.0.1:5432`; the disposable `nclms_dev` database is available.
- Docker/Podman are not installed. No managed Supabase project or external credentials were provisioned. Supabase token verification remains unavailable because `SUPABASE_URL` and `SUPABASE_ANON_KEY` are not configured.
- `pnpm dev:api` loads the ignored root `.env` for the API process. The Phase 11 worker connects to PostgreSQL and processes leased outbox events; production email delivery still requires provider configuration.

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
| 7. Learning Delivery & Attendance | Activity Bank, sessions, QR attendance, activity logs, student/evaluator/provider delivery UI | Yes; service and validation tests | Yes; disposable PostgreSQL | Authenticated HTTP and PostgreSQL integration pass; local route smoke passes; live Supabase/browser automation remain production gates | No |
| 8. Assessment & Evidence | Rubrics, journals, evidence metadata, scoring, evidence review, and moderation | Yes; service, validation, and UI states implemented | Yes; disposable PostgreSQL migration applied | Authenticated HTTP integration remains governed by test-only auth; local route smoke passes | No; live object-storage provider, Supabase auth, and browser E2E remain open |
| 9. Credit & Recognition Engine | Credit rules, append-only ledger, recognition decisions, programme application, reversal and student summary | Yes; service, validation, UI and unit coverage | Yes; disposable PostgreSQL migration and recognition lifecycle integration pass | Authenticated HTTP integration passes with test-only auth; local route smoke passes | No; official ABC confirmation, live auth and browser E2E remain open |
| 10. Progression & Documents | Backlogs, promotion/year-down, transfer/readmission, grievance, document issuance/revocation | Yes; lifecycle, transfer, grievance and document service/UI implemented | Yes; disposable PostgreSQL migration applied | Authenticated HTTP integration passes with test-only auth; local route smoke passes | No; degree authority, live auth, PDF storage and browser E2E remain open |
| 11. Reports & Notifications | Tenant-scoped aggregate dashboards, async aggregate CSV exports, email outbox status, recoverable PostgreSQL worker | Yes; permission, tenant isolation, export ownership, retry, lease recovery, duplicate-claim, and provider-failure tests pass | Yes; migration applied to disposable local `nclms_dev`; export and worker integration pass | Authenticated API, PostgreSQL worker, and web production build pass | No; email provider configuration, official ABC/APAAR integrations, live auth, and browser E2E remain open |
| 12–13. Hardening & Pilot | Load/security review, backup/restore, runbooks, pilot | Pending | No | No | No |

## Database Integration Status

- `database/prisma/schema.prisma` validates and Prisma Client v6.19.3 generates successfully.
- The reviewed initial migration (`20261215000000_initial_schema`) was applied only to local, disposable `nclms_dev`. `prisma migrate status` confirms the database is up to date. No destructive migration statements were run.
- Phase 7.1 migrations (`20261215120000_phase_7_1_activity_bank`, `20261215121500_phase_7_1_policy_reference`) were applied only to the same loopback `nclms_dev` database. They add the institution-owned Activity Bank, immutable submitted versions, outcome mappings, and a policy-reference field; they do not alter or delete existing records.
- Phase 7.2 migration `20261215041211_phase_7_2_learning_sessions` is present and `prisma migrate deploy` reports no pending migrations on loopback `nclms_dev`. It adds explicit timestamped learning sessions and lifecycle status; no destructive statements were used.
- Phase 7.3 migration `20261215160000_phase_7_3_attendance_and_activity` is present and applied to loopback `nclms_dev`. It adds attendance policy/challenges/records/events and student activity logs/review events. The migration was corrected before application because the initial schema already owned `Student.userId`; no duplicate column or constraint was retained.
- Phase 11 migration `20261215200000_phase_11_reports_notifications` is applied to loopback `nclms_dev`; it adds export state and outbox leases without altering or deleting existing records. Prisma confirms the schema is up to date.
- `corepack pnpm db:integration` runs opt-in service/database and authenticated Nest HTTP integration suites against PostgreSQL with synthetic records. It exercises institution/membership relations, identity resolution, university governance, cross-college/provider rejection, role permissions, invalid/missing identities and tenant context, manipulated URL scopes, student registry routes, bulk import, academic structure, course approval, basket eligibility, credit/timetable rules, waitlists, batch allocation, and the Phase 7.1 Activity Bank lifecycle. The fixtures remain in `nclms_dev`; they contain no real student data.
- Student merge now locks both source and target in stable ID order inside a transaction, checks both records belong to the active institution, rejects colliding identifiers explicitly, transfers every `StudentIdentifier` and `StudentEnrolment` reference, preserves each enrolment ID (and its attached course/history records), keeps the source record and original NCLMS ID/user mapping with `mergedIntoStudentId`, and writes a detailed append-only audit event in the same transaction. Same-target retries are idempotent, opposing/concurrent attempts serialize on the row locks, and an audit failure rolls back the entire merge.
- Phase 7.1 adds an institution-scoped, versioned Activity Bank and mappings to existing `LearningOutcome` rows. Activity versions freeze on submission; outcome mappings are unique, must match the selected approved course version, and are immutable after submission. Draft/version/lifecycle changes and mapping changes write `AuditLog` records in the same transaction. Row locks serialize edits, submission, review, mapping, and activation; only one version of an activity may be active at once. Later academic-review eligibility defaults off and requires a policy reference plus authorized approval; NCLMS records the reference but does not independently validate the institution's underlying policy.
- Student merge preserves the student's related identifier and enrolment records; current schema also includes attendance, assessment, activity, credit, lifecycle, grievance, document, and report-export records. Phase-specific integration coverage is recorded below and in `CHANGELOG.md`.
- The integration test exposed a real implementation defect: course offering creation dropped the submitted `scheduleSlot` and `requiresApproval` fields. The service now persists both, and timetable-conflict coverage passes against PostgreSQL.
- The authenticated tests create a Nest app and make HTTP requests through the real guards/controllers, overriding `AUTH_PROVIDER` only in the test module with a controlled in-memory token map. The production module still binds `SupabaseAuthProvider`; no test provider is registered in production. These are authenticated API integration tests, not full browser E2E, and do not verify Supabase token validation.
- There is no student self-service profile endpoint and no evaluator/assessment API enforcing `Batch.evaluatorUserId` assignment. Current tests verify that students/evaluators cannot use administrative registry/course routes and cannot cross tenant boundaries; they cannot prove self-record or assigned-course behavior that is not implemented. This remains an acceptance gap.

## Validation Results

Commands used the pinned pnpm version. Credentials are kept in ignored `.env` and are not printed in output.

- `corepack pnpm lint` and `corepack pnpm typecheck` — passed across workspaces; database lint/typecheck validate Prisma.
- `corepack pnpm test` — **90 passed, 9 skipped**. API: 63 passed; worker: 3; web: 4; UI: 1; validation: 19. Skipped tests are opt-in database integration suites; `contracts` and `types` have no unit tests.
- `corepack pnpm db:integration` — **3 suites and 9 integration tests passed** against local `nclms_dev`: six API database/authenticated HTTP tests and three outbox-worker tests for lease recovery, email retry/failure handling, and concurrent duplicate-claim prevention, alongside existing service workflow and tenant coverage.
- `corepack pnpm build` — passed across workspaces, including Prisma Client generation and the Next.js production build.
- `corepack pnpm db:validate`, `corepack pnpm db:generate`, and Prisma migration status — passed; Phase 11 migration is applied and status is up to date.
- `corepack pnpm db:validate` and `corepack pnpm db:generate` — passed after the Phase 7.1 schema changes.
- Reviewed and applied `20261215120000_phase_7_1_activity_bank` and `20261215121500_phase_7_1_policy_reference` to loopback `nclms_dev` using Prisma `migrate dev --create-only` and `migrate deploy`; Prisma confirmed all migrations applied successfully. The local integration harness uses `DATABASE_URL` as `DIRECT_URL` only when the latter is absent, and validates both targets as loopback `nclms_dev` before connecting.
- API using actual PostgreSQL: `/api/v1/health/live` HTTP 200; `/api/v1/health/ready` HTTP 200 with `config: up`, `database: up`.
- API using an unreachable synthetic database URL: liveness HTTP 200; readiness HTTP 503 with `database: down`. Ctrl+C stopped the local server and closed its listener. Root `pnpm dev:api` was verified to load ignored `.env` and report database readiness up.
- One agent-managed watch rebuild during source edits hit Windows `taskkill` access denied while Nest CLI tried to replace its child process. A fresh API start worked and Ctrl+C closed the listener; hot reload should be rechecked in the user's interactive shell if this recurs.
- The earlier Prisma `EPERM` was caused by stale Node PID 22360 holding `query_engine-windows.dll.node` open. The DLL was writable and not read-only. Stopping that stale process resolved generation without deleting dependencies or generated files.

## Blockers and Next Actions

1. Phase 7.2 session scheduling now uses explicit timestamps and same-batch overlap checks; do not infer additional timetable semantics from the existing free-form `scheduleSlot` string.
2. Implement student self-service ownership and evaluator/batch assignment checks before their respective Phase 7 API journeys can pass; these Phase 6.5 gaps remain open.
3. Configure Supabase only if live provider-token verification is required; no external service or credentials were provisioned.
4. Phase 11 worker processing uses the PostgreSQL outbox with leases and bounded retries. Production email delivery remains gated on provisioning an approved HTTPS provider implementing the documented idempotency contract; unconfigured or failed delivery remains visible. Official ABC/APAAR integrations require authority-approved specifications and credentials.
5. Recheck the one Windows Nest watch-restart `taskkill` access-denied event in a normal interactive development session.

**Production readiness:** Not claimed. Phase 11 repository implementation gates passed; phase-specific verification for earlier phases is recorded in the table and changelog. Full Playwright journeys, live Supabase auth, accessibility automation, production email delivery, official ABC/APAAR integration, operational security, and production hardening remain open.

**Phase 7 complete status:** Activity Bank, explicit session scheduling, QR challenge/check-in, attendance records, student activity submission, assigned reviewer queues, and institution-scoped delivery reports are implemented and tested. Student, evaluator, and provider surfaces include loading, denied, empty, error, success, and API action states. Live Supabase and Playwright remain external production verification gates.

**Phase 11 change record:** `corepack pnpm lint`, `corepack pnpm typecheck`, `corepack pnpm test`, `corepack pnpm build`, `corepack pnpm db:validate`, `corepack pnpm db:generate`, `corepack pnpm db:integration`, and Prisma migration status passed. The migration is applied only to loopback `nclms_dev`. Email provider configuration, official ABC/APAAR integrations, live auth, and browser E2E are not claimed.

Files changed: `apps/api/scripts/test-database-integration.mjs`; `apps/api/src/app.module.ts`; `apps/api/src/integration/authentication.integration.spec.ts`; `apps/api/src/modules/reports/notifications.controller.ts`; `apps/api/src/modules/reports/notifications.service.spec.ts`; `apps/api/src/modules/reports/notifications.service.ts`; `apps/api/src/modules/reports/reports.controller.ts`; `apps/api/src/modules/reports/reports.module.ts`; `apps/api/src/modules/reports/reports.service.spec.ts`; `apps/api/src/modules/reports/reports.service.ts`; `apps/web/src/app/college/[slug]/reports/page.tsx`; `apps/web/src/app/university/[slug]/reports/page.tsx`; `apps/web/src/components/reports-panel.tsx`; `apps/worker/package.json`; `apps/worker/src/main.ts`; `apps/worker/src/outbox-processor.integration.spec.ts`; `apps/worker/src/outbox-processor.ts`; `apps/worker/src/worker.spec.ts`; `apps/worker/src/worker.ts`; `database/prisma/migrations/20261215200000_phase_11_reports_notifications/migration.sql`; `database/prisma/schema.prisma`; `docs/phase-11-design-proposal.md`; `packages/validation/src/index.spec.ts`; `packages/validation/src/index.ts`; `pnpm-lock.yaml`; `PROJECT_STATUS.md`; `ROADMAP.md`; `CHANGELOG.md`.
