# Changelog

All notable changes to NCLMS will be documented in this file.

## [Unreleased]
### Fixed
- Stabilised validation orchestration: pinned pnpm lockfile can be checked without reinstalling dependencies; API/worker Jest and web/shared-package Vitest run only their intended suites; web lint uses ESLint 9 flat configuration.
- Added the NestJS `class-validator` and `class-transformer` runtime dependencies required by the existing global `ValidationPipe`.
- Made Prisma connections lazy so API liveness remains available when PostgreSQL is unavailable; readiness now performs a database query and reports connectivity separately.
- Made Prisma schema validation use synthetic localhost URLs only when no database URLs are configured; validation does not connect to a database.
- Expanded Git ignores for local `.env.*` files while allowing the committed-safe `.env.example` template.

### Verification
- `pnpm lint`, `pnpm typecheck`, and `pnpm test` passed; tests: 46 passed (API 33, worker 2, web 4, UI 1, validation 6).
- `pnpm --filter '!@nclms/database' -r build` passed. Full `pnpm build` stopped at Prisma client generation with Windows `EPERM` replacing the generated query-engine DLL.
- Local API liveness returned HTTP 200; readiness correctly returned degraded/database down against an unreachable synthetic localhost URL. No PostgreSQL server was available; no migrations were run.
- Project status and phase acceptance descriptions were corrected to distinguish implementation and unit verification from database integration and production readiness.

### Added
- **Phase 6:** Added `Batch` and `CourseEnrolment` to `database/prisma/schema.prisma`; implemented `EnrolmentModule` (`EnrolmentService`, `EnrolmentController`) with server-side Course Basket eligibility, semester/category credit caps, timetable conflict checks, waitlisting, and batch allocation.
- **Phase 5:** Added `AcademicYear`, `Programme`, `CurriculumVersion`, `CurriculumCategoryRequirement`, `CourseCategory`, `CourseMaster`, `CourseVersion`, `LearningOutcome`, and `CourseOffering` to `database/prisma/schema.prisma`; implemented `AcademicModule` and `CourseModule` with versioned course proposals, separate proposed/approved credits, and approval-gated offerings.
- **Phase 4:** Added `Student`, `StudentIdentifier`, `StudentEnrolment`, and `BulkImportJob` to `database/prisma/schema.prisma`; implemented `StudentModule` (`StudentService`, `StudentController`) with permanent `NCLMS Student ID` generation, duplicate detection, bulk import reporting, profile verification, and tenant-scoped identity merging.
- **Phase 3:** Added `InstitutionRelationship`, `User`, `Role`, `UserMembership`, and `SupportAccessGrant` to `database/prisma/schema.prisma`; added RBAC/ABAC permissions and Zod schemas; implemented `AuditModule`, `IdentityModule` (`SupabaseAuthProvider`, `AuthGuard`, `TenantScopeGuard`, privilege-escalation-safe custom roles), `InstitutionModule`, and multi-tenant isolation tests.
- **Phase 2:** Built `@nclms/ui` institutional design system (`AppShell`, `StudentShell`, `PageHeader`, `DataTable`, `StatePanel`, `TableSkeleton`, `SlideOverDrawer`, `StatusBadge`, `Button`) and all 6 portal shells (`/platform`, `/university/[slug]`, `/college/[slug]`, `/provider/[slug]`, `/evaluator`, `/student/[collegeCode]`) plus `/login`, `error.tsx`, and `not-found.tsx`.
- **Phase 0:** Architecture, requirement validation, technology evaluation, security, UI/UX, and roadmap review approved (`ADR-001`, `ADR-002`, `ADR-003`).
- **Phase 1:** Initialized `pnpm` monorepo (`apps/web`, `apps/api`, `apps/worker`, `packages/ui`, `packages/contracts`, `packages/validation`, `packages/types`, `packages/config`, `database`), Prisma foundation schema (`Institution`, `OutboxEvent`, `AuditLog`), NestJS health endpoints (`/api/v1/health/live`, `/api/v1/health/ready`), Next.js 15 institutional entry page, and GitHub Actions CI workflow (`.github/workflows/ci.yml`).
