# NCLMS — Project Status

**Current Phase:** Database integration preparation; Phase 7 has not started.
**Last Updated:** 2026-12-15

## Product and Architecture

NCLMS is a multi-institution academic credit and learning management platform for academic authorities, colleges, approved external providers, evaluators, and students. Its intended modular-monolith architecture uses Next.js, NestJS, PostgreSQL/Prisma, shared TypeScript packages, and a PostgreSQL outbox worker. Academic policies and approval authority remain institutionally configured; NCLMS does not replace official ABC/APAAR/NAD or degree-awarding systems.

## Repository and Environment

- The reviewed initial repository is captured in Git commit `c39f4e4` on `master`.
- `pnpm@10.34.10` is pinned. Frozen lockfile validation passed across all 10 workspaces.
- `.env`, `.env.*`, dependencies, generated output, and build/test artifacts are excluded from Git. `.env.example` is the only environment template found. A scan found no common credential patterns in source files.
- No database or Supabase credentials are configured.
- PostgreSQL client/pgAdmin tooling exists, but the PostgreSQL server executable and service are absent; localhost port 5432 refuses connections. Docker/Podman are not installed.
- **Recommended local database option:** install the PostgreSQL Community Windows server using the EDB installer linked by the [official PostgreSQL Windows downloads page](https://www.postgresql.org/download/windows/). It avoids Docker/runtime setup and external credentials, but requires a local-only password and local data directory. Docker is reproducible but Docker Desktop is absent. Supabase Cloud would add a managed external service and credentials, so it needs explicit approval and is not recommended for this disposable local verification step.

## Phase Implementation and Verification

“Implemented” means code exists for planned scope; it does not imply database integration, end-to-end acceptance, or production readiness.

| Phase | Implementation status | Verification status |
|---|---|---|
| 0. Discovery & Architecture | ADRs and product/technical plans present | Documentation reviewed |
| 1. Engineering Foundation | Monorepo, app/package shells, Prisma schema, health routes, CI | Lint, typecheck, 47 unit tests, Prisma validation/client generation, and full workspace build pass. API liveness/shutdown pass; DB-backed readiness is correctly degraded. |
| 2. Design System & Portals | Shared UI package and six portal routes present | Production build and route rendering verified; no accessibility audit recorded |
| 3. Identity & Tenancy | Provider abstraction, guards, memberships, permissions and tenant resolution present | Unit tests pass; no database-backed tenant isolation or live auth integration |
| 4. Student Registry | Student services, identifiers, imports, verification and merge workflows present | Unit tests pass; no database-backed registration/import journey |
| 5. Academic Structure & Courses | Academic/course services, versioning and approval workflows present | Unit tests pass; no database-backed course approval journey |
| 6. Course Basket & Enrolment | Eligibility, credit caps, timetable checks, waitlisting and batch allocation present | Unit tests pass; no database-backed enrolment journey |
| 7. Learning Delivery & Attendance | Not started | Not verified |
| 8–13. Later phases | Pending | Not verified |

## Database Preparation and Integration Status

- `database/prisma/schema.prisma` validates and Prisma Client v6.19.3 generates successfully.
- No migration files existed. An initial migration was generated from the current Prisma schema at `database/prisma/migrations/20261215000000_initial_schema/migration.sql`. Static review found 13 enums, 23 tables, 20 unique indexes, 25 indexes, and 30 foreign keys; no destructive `DROP`, `TRUNCATE`, or `DELETE` statements. It has **not** been applied.
- No PostgreSQL server is available, so database connectivity, applying the migration, and database constraints/relationships at runtime are **not verified**. No student data or database was touched.
- Institution/user, student identifier, tenant-isolation, academic/course approval, credit-limit, timetable, waitlist, and batch-allocation tests remain unit tests using mocks. Database integration and end-to-end verification are pending.

## Current Validation Results

Commands used the pinned pnpm version. API failure checks used only a synthetic localhost URL.

- `pnpm lint` — passed. ESLint 9 checks web, API, worker, shared package source, and database scripts with Next, TypeScript, React, Hooks, and accessibility rules. Database lint validates Prisma. Placeholder lint scripts were removed.
- `pnpm typecheck` — passed across workspaces; database typecheck validates the Prisma schema.
- `pnpm test` — passed: **47 tests** (API 34, worker 2, web 4, UI 1, validation 6). API/worker use Jest; web/UI/validation use Vitest. `contracts` and `types` currently have no test files. No database integration test suite exists yet.
- `pnpm build` — passed across all workspaces, including Prisma Client generation and Next.js production build.
- `pnpm db:validate` — passed; validation uses synthetic localhost URLs only when environment variables are absent and does not connect.
- `pnpm db:generate` — passed.
- API runtime with unreachable local PostgreSQL URL — `/api/v1/health/live` returned HTTP 200 / `ok`; `/api/v1/health/ready` returned HTTP 503 / `degraded`, `config: up`, `database: down`. The API started independently of PostgreSQL. Ctrl+C shutdown ended the process; port 4403 was no longer listening and no Node process retained the Prisma query-engine DLL.
- The previous Prisma `EPERM` was caused by stale Node PID 22360 holding `query_engine-windows.dll.node` open. The DLL was writable and not read-only. After stopping that stale API process, Prisma generation and the full build passed without deleting dependencies or generated files.

## Blockers and Next Actions

1. Approve/provide a local PostgreSQL server and local-only development password, or select another explicitly disposable database option.
2. Apply the initial migration only to the confirmed disposable development database; verify connection, schema constraints, and relations.
3. Add/run database integration tests for Phases 3–6, including tenant isolation and successful/failed academic workflows.
4. Configure Supabase only if live authentication integration is required; no external service or credentials are currently configured.
5. Keep Phase 7 paused until database-backed verification is complete.

**Production readiness:** Not claimed. Existing Phase 2–6 modules are implemented and unit-tested, but are not database-integrated or end-to-end verified.
