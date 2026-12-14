# Changelog

All notable changes to NCLMS will be documented in this file.

## [Unreleased]

### Added
- Added an opt-in PostgreSQL service integration test at `apps/api/src/integration/database.integration.spec.ts` covering institution and membership relations, identity resolution, university governance, cross-college isolation, student registration/identifiers/verification, academic structure, course approval, basket eligibility, credit and timetable rejection, waitlisting, batch allocation, and database uniqueness.
- Added `corepack pnpm db:integration`, guarded to loopback `nclms_dev` only. Test records are synthetic and retained in the disposable database.
- Added `scripts/dev-api.mjs` so root `pnpm dev:api` loads local ignored `.env` without adding a dotenv dependency.

### Fixed
- Fixed `CourseService.createCourseOffering` to persist the validated `scheduleSlot` and `requiresApproval` values. PostgreSQL integration exposed that dropping the schedule slot prevented timetable conflict checks from detecting clashes.
- Replaced the example PostgreSQL password with an explicit local placeholder and documented optional Supabase auth variables in `.env.example`.

### Database and Runtime Verification
- Installed official EDB PostgreSQL 18.7 locally; `postgresql-x64-18` runs on `127.0.0.1:5432`. Created the disposable `nclms_dev` database and stored its generated local-only credential in ignored `.env`.
- Reviewed and applied `20261215000000_initial_schema` only to `nclms_dev`. `prisma migrate status` reports the database is up to date. The database contains synthetic integration fixtures only; no real student data was connected.
- `corepack pnpm db:integration` passed twice after the timetable field fix. A duplicate institution insert was rejected by PostgreSQL uniqueness; related institution, identity, student, academic, course, offering, enrolment and batch rows persisted successfully.
- With PostgreSQL available, `/api/v1/health/live` returned HTTP 200 and `/api/v1/health/ready` returned HTTP 200 with `database: up`. With a synthetic unreachable database URL, liveness returned HTTP 200 and readiness returned HTTP 503 with `database: down`.
- One agent-managed Nest watch rebuild during source edits received Windows `taskkill` access denied while replacing a child process. A fresh start and health check passed; recheck watch reload in a normal interactive shell if it recurs.
- `corepack pnpm lint`, `corepack pnpm typecheck`, `corepack pnpm test`, `corepack pnpm build`, `corepack pnpm db:validate`, and `corepack pnpm db:generate` passed. Default tests reported 47 passed and one opt-in database integration test skipped; the integration test was run separately and passed.
- Supabase is not provisioned or configured. Live provider-token verification, authenticated HTTP/browser E2E, bulk student import/merge DB flows, and outbox worker persistence remain unverified. Production readiness is not claimed; Phase 7 has not started.

### Foundation Stabilisation (commit `97fa72a`)
- Pinned `pnpm@10.34.10`; repaired ESLint 9 flat configuration and workspace lint/test commands; removed no-op lint placeholders.
- Added the NestJS `class-validator` and `class-transformer` runtime dependencies needed by the existing global `ValidationPipe`.
- Made Prisma connections lazy, readiness database-aware with correct HTTP status codes, and enabled Nest shutdown hooks.
- Resolved Prisma generation `EPERM`: stale Node PID 22360 held `query_engine-windows.dll.node` open. The DLL ACL permitted modification and it was not read-only; stopping the stale process resolved generation without deleting dependencies or generated files.
- Generated and statically reviewed the initial Prisma migration. The reviewed SQL contains 13 enums, 23 tables, 20 unique indexes, 25 indexes, and 30 foreign keys; it contains no `DROP`, `TRUNCATE`, or `DELETE` statements.
- Initial foundation validation passed lint, typecheck, 47 unit tests, Prisma validation/client generation, and workspace build. At that commit PostgreSQL was not yet installed and the migration was unapplied.

### Earlier Phase Implementation History
- **Phase 6:** Added `Batch` and `CourseEnrolment`; implemented Course Basket eligibility, credit caps, timetable checks, waitlisting, and batch allocation.
- **Phase 5:** Added academic years, programmes, curricula, categories, versioned courses, learning outcomes, offerings, and course approval flows.
- **Phase 4:** Added student identities, identifiers, enrolment, bulk import reporting, profile verification, and tenant-scoped identity merging.
- **Phase 3:** Added institution relationships, users, roles, memberships, support grants, audit, auth provider abstraction, guards, permissions, and tenant isolation tests.
- **Phase 2:** Added the shared UI design system and six portal shells plus login/error/not-found states.
- **Phase 0–1:** Approved architecture ADRs and initialized the pnpm monorepo, Prisma foundation schema, Nest health routes, Next.js entry page, and CI workflow.
