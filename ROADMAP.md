# NCLMS — Development Roadmap

**Current focus:** Stabilise and integration-verify the existing foundation. Phase 7 remains blocked on local database connectivity and full build verification.

| Phase | Scope | Acceptance Gate | Status |
|---|---|---|---|
| **0. Discovery & Architecture** | Requirement validation, stack evaluation, ADRs, execution plan. | Approved Phase 0 plan. | Done |
| **1. Repo & Engineering Foundation** | `pnpm` monorepo, shared configs, `web`/`api`/`worker` skeletons, Prisma base, CI. | Clean build, lint, typecheck, unit tests, health checks. | Implemented; lint/typecheck/tests and app/package builds pass; Prisma generation blocks full build |
| **2. Design System & Portal Shells** | Institutional Slate + Deep Teal tokens, IBM Plex Sans, 6 portal shells, state patterns. | Desktop/mobile layout & accessibility baseline verified. | Implemented; portal routes/build verified; accessibility gate pending |
| **3. Identity & Institution Tenancy** | Auth provider wrapper, OTP/MFA policy, RBAC/ABAC guards, student slug context, audit log. | Cross-tenant isolation test suite passes 100%. | Implemented; unit tests pass; live provider/database isolation gate pending |
| **4. Master Data & Student Registry** | Institutions, relationships, `NCLMS Student ID`, bulk import, verification, merge. | Import error/duplicate & verification E2E pass. | Implemented; unit tests pass; database/E2E gate pending |
| **5. Academic Structure & Courses** | Programmes, curriculum versions, categories, Course Master/Offerings, approvals. | Versioned curriculum & approval tests pass. | Implemented; unit tests pass; database/E2E gate pending |
| **6. Course Basket & Enrolment** | Eligibility, prerequisites, caps, timetable conflicts, waitlist, batch allocation. | Full enrolment E2E journey passes. | Implemented; unit tests pass; database/E2E gate pending |
| **7. Learning Delivery & Attendance** | Activity Bank, outcomes, sessions, rotating QR attendance, Activity Log. | QR replay/expiry & verified-hour tests pass. | Not started; wait for foundation integration verification |
| **8. Assessment & Evidence** | Learning Journal, private storage uploads, rubrics, grading, moderation. | Signed-URL security & rubric tests pass. | Pending |
| **9. Credit & Recognition Engine** | 10-state Credit Ledger, Rules Engine, surplus/gap analysis, multi-college requests. | Ledger immutability & recognition E2E pass. | Pending |
| **10. Progression & Documents** | Backlogs, promotion, transfer, readmission, grievance, PDF/QR certificates. | Progression & document verification/revocation pass. | Pending |
| **11. Reports & Notifications** | Scoped dashboards, async exports, email outbox templates, ABC/APAAR readiness. | Report permission & outbox retry tests pass. | Pending |
| **12–13. Hardening & Pilot** | k6 load tests, OWASP security review, backup/restore drill, runbooks, pilot. | Production readiness sign-off & pilot acceptance. | Pending |
