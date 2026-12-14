# NCLMS — Project Status

**Current Phase:** Foundation stabilisation; Phase 7 has not started.
**Last Updated:** 2026-12-15

## Product and Architecture

NCLMS is a multi-institution academic credit and learning management platform for academic authorities, colleges, approved external providers, evaluators, and students. Its intended modular-monolith architecture uses Next.js, NestJS, PostgreSQL/Prisma, shared TypeScript packages, and a PostgreSQL outbox worker. Academic policies and approval authority remain institutionally configured; NCLMS does not replace official ABC/APAAR/NAD or degree-awarding systems.

## Repository and Environment

- The initial repository was entirely untracked on `master`, with no existing commits. The reviewed repository is now captured in the initial Git baseline commit.
- `pnpm@10.34.10` is pinned in `package.json`; frozen lockfile validation passed across all 10 workspaces.
- `.env`, `.env.*`, dependencies, generated output, and build/test artifacts are excluded from Git. `.env.example` is the only environment template found. A scan found no common credential patterns in source files.
- No root `.env` or active database/auth environment is configured.
- A PostgreSQL client is installed, but no local server listens on port 5432. Docker/Podman and PostgreSQL server binaries are unavailable. No database was created, connected, or migrated.

## Phase Implementation and Verification

“Implemented” means code exists for the planned scope; it does not imply integration acceptance or production readiness.

| Phase | Implementation status | Verification status |
|---|---|---|
| 0. Discovery & Architecture | ADRs and product/technical plans present | Documentation reviewed |
| 1. Engineering Foundation | Monorepo, app/package shells, Prisma schema, health routes, CI | Lint/typecheck/tests pass. App/package builds pass excluding Prisma client regeneration; full build blocked by Windows `EPERM` replacing generated engine DLL. |
| 2. Design System & Portals | Shared UI package and six portal routes present | Production build passed; root, login and six portal routes returned HTTP 200. No accessibility audit recorded. |
| 3. Identity & Tenancy | Provider abstraction, guards, memberships, permissions and tenant resolution present | Identity and tenant-scope unit tests pass. No live Supabase or PostgreSQL tenant-isolation integration run. |
| 4. Student Registry | Student service, identifiers, imports, verification and merge workflows present | Student service unit tests pass. No database-backed import/registration journey run. |
| 5. Academic Structure & Courses | Academic/course services, versioning and approval workflows present | Unit tests pass. No database-backed approval journey run. |
| 6. Course Basket & Enrolment | Eligibility, credit caps, timetable checks, waitlisting and batch allocation present | Unit tests pass. No full database-backed enrolment journey run. |
| 7. Learning Delivery & Attendance | Not started | Not verified |
| 8–13. Later phases | Pending | Not verified |

## Current Validation Results

Commands were run using the pinned pnpm version. The API health check used only a synthetic localhost URL and did not contact real student data.

- `pnpm lint` — passed. Web ESLint uses the existing Next rules through an ESLint 9 flat config; Prisma schema validation supplies synthetic localhost URLs when none are configured and does not connect to PostgreSQL. Other workspace lint scripts remain explicit no-op placeholders.
- `pnpm typecheck` — passed across the workspaces.
- `pnpm test` — passed: **46 tests** (API 33, worker 2, web 4, UI 1, validation 6). API and worker use Jest; web/UI/validation use Vitest. Database integration tests are not implemented and the database script reports that they require configuration.
- `pnpm build` — failed at `prisma generate` with Windows `EPERM` while replacing `query_engine-windows.dll.node` in ignored `node_modules`.
- `pnpm --filter '!@nclms/database' -r build` — passed for API, worker, web, and shared packages. Next.js printed a warning that it did not detect its plugin in the flat config; the standalone web lint command passed.
- `pnpm install --frozen-lockfile --lockfile-only --offline` — passed. A full offline install declined to replace the existing `node_modules` without an interactive confirmation; no clean reinstall was performed.
- API local startup — passed with an unreachable synthetic localhost PostgreSQL URL. `GET /api/v1/health/live` returned HTTP 200 / `ok`; `GET /api/v1/health/ready` returned HTTP 200 / `degraded` with `config: up`, `database: down`. This verifies runtime startup and DB failure reporting, not successful database connectivity.
- Worker build and unit tests pass, but the current worker is still a timer-only skeleton and does not process outbox records.
- Database — schema validates; connection and migration remain unverified because no local PostgreSQL server is available. No migrations were run.

## Blockers and Next Actions

1. Provide an explicitly disposable local PostgreSQL server/database, then verify connection and migrations against that target only.
2. Resolve the Prisma engine DLL replacement issue (likely file locking/Windows environment) and rerun the full workspace build.
3. Configure local Supabase Auth only if live authentication integration testing is required; current unit tests do not contact it.
4. Add or run database-backed tenant-isolation and Phase 4–6 journey tests before treating those phases as acceptance-complete.
5. Keep Phase 7 paused until foundation integration verification is complete.

**Production readiness:** Not claimed. Existing Phase 2–6 modules are implemented and unit-tested, but are not yet ready to rely on as database-integrated Phase 7 foundations.
