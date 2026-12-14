# NCLMS — Development Roadmap

**Current focus:** Phase 7.2 session management. Phase 7.1 Activity Bank APIs and PostgreSQL integration are verified; student self-service and evaluator-assignment gaps remain prerequisites for the later attendance and review workflows.

| Phase | Scope | Acceptance gate | Status |
|---|---|---|---|
| **0. Discovery & Architecture** | Requirement validation, stack evaluation, ADRs, execution plan. | Approved Phase 0 plan. | Done; ADRs present |
| **1. Repo & Engineering Foundation** | `pnpm` monorepo, shared configs, web/API/worker skeletons, Prisma, CI. | Lint, typecheck, unit tests, build and health checks. | Implemented; lint, typecheck, unit tests, builds, Prisma generation and API health checks pass |
| **2. Design System & Portal Shells** | Institutional tokens, shared UI, six portal shells and state patterns. | Portal routes/build and accessibility baseline verified. | Implemented; build and prior route smoke checks verified; accessibility audit pending |
| **3. Identity & Institution Tenancy** | Auth provider wrapper, RBAC/ABAC, memberships, tenant context, audit. | Authenticated HTTP tenant/role checks pass; live provider auth and student/evaluator specialized access are implemented and verified. | Implemented; service/database and controlled-provider HTTP tests pass for university, college, provider, invalid identity/context, permissions, URL scope manipulation and cross-tenant denials. Supabase, student self-service and evaluator assignment enforcement remain gaps |
| **4. Master Data & Student Registry** | Institutions, relationships, student IDs, imports, verification, merge. | Registration, import error/duplicate, verification and transactional merge scenarios verified. | Implemented; PostgreSQL tests cover bulk import and merge preservation, conflict rejection, idempotency/concurrency and rollback. No student self-service endpoint exists |
| **5. Academic Structure & Courses** | Academic years, programmes, curriculum, course versions, offerings and approvals. | Academic data, approval and offering scenarios verified against PostgreSQL. | Implemented; selected PostgreSQL service workflows verified |
| **6. Course Basket & Enrolment** | Eligibility, credit caps, timetable conflicts, waitlist, batch allocation. | Successful and rejected enrolment paths verified against PostgreSQL. | Implemented; basket, credit/timetable rejection, waitlist and batch workflows verified at service/database level |
| **7. Learning Delivery & Attendance** | Activity Bank, outcomes, sessions, rotating QR attendance, Activity Log. | QR replay/expiry and verified-hour tests pass. | 7.1 complete: versioned Activity Bank, outcome mapping, role/tenant API checks and PostgreSQL integration pass. No portal UI or browser E2E yet. 7.2 session management is next. Student self-access and evaluator assignment enforcement remain open for later workflows. Worker persistence does not block attendance core work |
| **8. Assessment & Evidence** | Learning Journal, private storage uploads, rubrics, grading, moderation. | Signed-URL security and rubric tests pass. | Pending |
| **9. Credit & Recognition Engine** | Credit Ledger, Rules Engine, surplus/gap analysis, multi-college requests. | Ledger immutability and recognition E2E pass. | Pending |
| **10. Progression & Documents** | Backlogs, promotion, transfer, readmission, grievance, certificates. | Progression and document verification/revocation pass. | Pending |
| **11. Reports & Notifications** | Scoped dashboards, async exports, email outbox, ABC/APAAR readiness. | Permission and outbox retry tests pass. | Pending |
| **12–13. Hardening & Pilot** | Load/security review, backup/restore, runbooks, pilot. | Readiness sign-off and pilot acceptance. | Pending |

## Current Verification Commands

- `corepack pnpm lint`
- `corepack pnpm typecheck`
- `corepack pnpm test`
- `corepack pnpm build`
- `corepack pnpm db:validate`
- `corepack pnpm db:generate`
- `corepack pnpm db:integration` — requires local `.env` targeting loopback `nclms_dev`; test rows are synthetic and retained.

**Production readiness is not claimed.** The transactional outbox worker currently starts/stops a timer only; it does not process outbox rows. Keep PostgreSQL outbox architecture, with no Redis/BullMQ addition justified. Phase 7 remains paused pending the access gaps listed above.
