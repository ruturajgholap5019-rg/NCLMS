# NCLMS — Development Roadmap

**Current focus:** Finish verification and close the remaining Phase 3–6 integration gaps. Phase 7 remains paused.

| Phase | Scope | Acceptance gate | Status |
|---|---|---|---|
| **0. Discovery & Architecture** | Requirement validation, stack evaluation, ADRs, execution plan. | Approved Phase 0 plan. | Done; ADRs present |
| **1. Repo & Engineering Foundation** | `pnpm` monorepo, shared configs, web/API/worker skeletons, Prisma, CI. | Lint, typecheck, unit tests, build and health checks. | Implemented; lint, typecheck, unit tests, builds, Prisma generation and API health checks pass |
| **2. Design System & Portal Shells** | Institutional tokens, shared UI, six portal shells and state patterns. | Portal routes/build and accessibility baseline verified. | Implemented; build and prior route smoke checks verified; accessibility audit pending |
| **3. Identity & Institution Tenancy** | Auth provider wrapper, RBAC/ABAC, memberships, tenant context, audit. | Tenant isolation and authenticated HTTP flow verified. | Implemented; PostgreSQL service integration verifies identity mapping, university governance and cross-college rejection; Supabase token and HTTP auth pending |
| **4. Master Data & Student Registry** | Institutions, relationships, student IDs, imports, verification, merge. | Registration, import error/duplicate, verification and merge flows verified. | Implemented; DB integration covers registration, identifiers, verification and tenant-scoped listing; bulk import/merge DB checks pending |
| **5. Academic Structure & Courses** | Academic years, programmes, curriculum, course versions, offerings and approvals. | Academic data, approval and offering scenarios verified against PostgreSQL. | Implemented; selected PostgreSQL service workflows verified |
| **6. Course Basket & Enrolment** | Eligibility, credit caps, timetable conflicts, waitlist, batch allocation. | Successful and rejected enrolment paths verified against PostgreSQL. | Implemented; basket, credit/timetable rejection, waitlist and batch workflows verified at service/database level |
| **7. Learning Delivery & Attendance** | Activity Bank, outcomes, sessions, rotating QR attendance, Activity Log. | QR replay/expiry and verified-hour tests pass. | Not started; wait for remaining Phase 3–6 verification gaps to close |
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

**Production readiness is not claimed.** Phase 7 starts only after the remaining Phase 3–6 integration gaps are reviewed and accepted.
