# Changelog

All notable changes to NCLMS will be documented in this file.

## [Unreleased]
### Fixed
- Stabilised validation orchestration: pinned pnpm lockfile can be checked without reinstalling dependencies; API/worker Jest and web/shared-package Vitest run only their intended suites; web lint uses ESLint 9 flat configuration.
- Added the NestJS `class-validator` and `class-transformer` runtime dependencies required by the existing global `ValidationPipe`.
- Made Prisma connections lazy so API liveness remains available when PostgreSQL is unavailable; readiness now performs a database query and reports connectivity separately.
- Readiness now returns HTTP 503 when required database connectivity is down and HTTP 200 when the health query succeeds; Nest shutdown hooks are enabled.
- Made Prisma schema validation use synthetic localhost URLs only when no database URLs are configured; validation does not connect to a database.
- Expanded Git ignores for local `.env.*` files while allowing the committed-safe `.env.example` template.
- Replaced workspace no-op lint scripts with a central ESLint 9 run over web, API, worker, shared package, and database script sources. Database lint/typecheck validate the Prisma schema.
- Resolved Prisma generation `EPERM`: stale Node PID 22360 had the query-engine DLL loaded. After confirming the DLL ACL and stopping the stale process, client generation and full build succeeded.

### Verification
- `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` passed; tests: 47 passed (API 34, worker 2, web 4, UI 1, validation 6).
- `pnpm db:validate` and `pnpm db:generate` passed. The initial migration generated from Prisma has 13 enums, 23 tables, 20 unique indexes, 25 indexes, and 30 foreign keys; it is not applied.
- Local API probe with unreachable synthetic PostgreSQL URL: liveness HTTP 200; readiness HTTP 503 with `database: down`. Ctrl+C shutdown ended the listener and released the query-engine DLL.
- PostgreSQL server/client connectivity remains unavailable on this machine. No database was created or migrated, and no Phase 3–6 database integration or E2E tests were run.

### Added
- Generated the initial PostgreSQL migration at `database/prisma/migrations/20261215000000_initial_schema/migration.sql` from the current Prisma schema. It is a reviewable schema baseline only and awaits application to a disposable development database.

### Added
- **Phase 6:** Added `Batch` and `CourseEnrolment` to `database/prisma/schema.prisma`; implemented `EnrolmentModule` (`EnrolmentService`, `EnrolmentController`) with server-side Course Basket eligibility, semester/category credit caps, timetable conflict checks, waitlisting, and batch allocation.
- **Phase 5:** Added `AcademicYear`, `Programme`, `CurriculumVersion`, `CurriculumCategoryRequirement`, `CourseCategory`, `CourseMaster`, `CourseVersion`, `LearningOutcome`, and `CourseOffering` to `database/prisma/schema.prisma`; implemented `AcademicModule` and `CourseModule` with versioned course proposals, separate proposed/approved credits, and approval-gated offerings.
- **Phase 4:** Added `Student`, `StudentIdentifier`, `StudentEnrolment`, and `BulkImportJob` to `database/prisma/schema.prisma`; implemented `StudentModule` (`StudentService`, `StudentController`) with permanent `NCLMS Student ID` generation, duplicate detection, bulk import reporting, profile verification, and tenant-scoped identity merging.
- **Phase 3:** Added `InstitutionRelationship`, `User`, `Role`, `UserMembership`, and `SupportAccessGrant` to `database/prisma/schema.prisma`; added RBAC/ABAC permissions and Zod schemas; implemented `AuditModule`, `IdentityModule` (`SupabaseAuthProvider`, `AuthGuard`, `TenantScopeGuard`, privilege-escalation-safe custom roles), `InstitutionModule`, and multi-tenant isolation tests.
- **Phase 2:** Built `@nclms/ui` institutional design system (`AppShell`, `StudentShell`, `PageHeader`, `DataTable`, `StatePanel`, `TableSkeleton`, `SlideOverDrawer`, `StatusBadge`, `Button`) and all 6 portal shells (`/platform`, `/university/[slug]`, `/college/[slug]`, `/provider/[slug]`, `/evaluator`, `/student/[collegeCode]`) plus `/login`, `error.tsx`, and `not-found.tsx`.
- **Phase 0:** Architecture, requirement validation, technology evaluation, security, UI/UX, and roadmap review approved (`ADR-001`, `ADR-002`, `ADR-003`).
- **Phase 1:** Initialized `pnpm` monorepo (`apps/web`, `apps/api`, `apps/worker`, `packages/ui`, `packages/contracts`, `packages/validation`, `packages/types`, `packages/config`, `database`), Prisma foundation schema (`Institution`, `OutboxEvent`, `AuditLog`), NestJS health endpoints (`/api/v1/health/live`, `/api/v1/health/ready`), Next.js 15 institutional entry page, and GitHub Actions CI workflow (`.github/workflows/ci.yml`).
