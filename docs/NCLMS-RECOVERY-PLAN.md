# NCLMS Recovery & Completion Plan

## Objective

Recover the existing NCLMS codebase into a coherent, usable multi-institution academic credit and learning management product. The work must be driven by working role-based journeys, not by phase labels or route availability alone.

The existing repository and database model are the baseline. Preserve validated business logic, migrations, audit history, and tenant boundaries. Do not rewrite working services merely to make the code look new. Do not claim a module is complete until its UI, API workflow, authorization, persistence, error handling, and acceptance tests agree.

## Delivery rules

1. Work only in the NCLMS repository. All changes go to `recovery/*` branches and are proposed through pull requests; do not push to `master` or deploy without explicit approval.
2. Before changing a module, inspect its route, UI, API controller/service, validation, database model, permissions, and tests.
3. For each module: document the gap → implement the smallest complete workflow → add/update tests → run lint, typecheck, tests, build and relevant database integration → review the diff → commit.
4. Never replace real API data with hardcoded demo metrics. If no data exists, show a truthful empty state. Never show a fake success state.
5. Keep all academic policy rules configurable and versioned. Do not hardcode one university's interpretation of NEP.
6. Tenant identity comes from verified server-side membership, never from a URL slug, client local storage, or a user-editable field.
7. Keep student evidence private. Use authorised, short-lived upload/download access and explicit ownership checks.
8. Make the interface responsive, keyboard accessible, consistent, and usable at realistic data volumes.

## Phase gates

| Phase | Workstream | Required outcome |
|---|---|---|
| 0 | Product and architecture baseline | Confirm the domain model, portal boundaries, user journeys, policy assumptions, architecture decisions and non-goals. Record unresolved decisions instead of guessing. |
| 1 | Repository and engineering foundation | Reconcile documentation with actual code; verify install, lint, typecheck, tests, build, migrations and CI. Establish branch/PR workflow and a reliable local verification checklist. |
| 2 | Design system and portal experience | Create a consistent visual system, responsive shell, navigation, page layouts, tables, forms, filters, drawers, dialogs, notifications, loading/empty/error/success states and accessible interactions. Remove placeholder-only navigation. |
| 3 | Identity, roles and tenancy | Implement real authentication integration, session lifecycle, server-side role and membership checks, scoped permissions, evaluator assignments, student self-service ownership and cross-tenant denial tests. |
| 4 | Institution and student master | Complete institution relationships, student registry, identifiers, imports, duplicate handling, verification, merge history and profile self-service. |
| 5 | Academic structure and course catalogue | Complete academic years, programmes, departments, semesters, curriculum versions, course master, course offerings and approval workflows. |
| 6 | Course discovery and enrolment | Complete course basket, eligibility, prerequisites, credit/category caps, capacity, waitlist, timetable conflicts, approvals and enrolment history. |
| 7 | Learning delivery and attendance | Complete Activity Bank, outcomes, provider/college sessions, batch roster, attendance, QR check-in, activity log, verified hours and scoped delivery reporting. |
| 8 | Assessment and evidence | Complete learning journal, secure evidence upload, rubrics, grading, evaluator assignment, moderation, feedback and immutable decision history. |
| 9 | Credit engine and recognition | Complete explainable eligibility rules, credit ledger lifecycle, surplus handling, cross-institution recognition request/review/decision, reversals and audit trail. |
| 10 | Progression and documents | Complete backlogs, transfer, multiple entry/exit, readmission, programme changes, grievance, certificates, verification and revocation. |
| 11 | Reports and notifications | Complete role-scoped dashboards, reports, exports, notifications, delivery status, retry handling and operational visibility. |
| 12 | Security, performance and operations | Complete threat review, accessibility and browser E2E, performance profiling, rate limits, backup/restore, observability, deployment checks and operational runbooks. |
| 13 | Pilot readiness | Complete institution-approved UAT, test data handling, training, support ownership, rollback plan and written pilot acceptance. |

## Portal feature ownership

The role-to-feature matrix in `docs/portal-feature-matrix.md` is the product boundary reference. Every navigation item must map to an implemented page and an authorised workflow, or be deliberately hidden until ready. A route returning HTTP 200 is not an acceptance criterion.

## Portal experience principles

- Platform Administration manages platform-level institutions, institution relationships, global roles, platform configuration, support access and audit oversight. It must not act as a university or college operator.
- University Authority governs affiliated colleges, academic structures, curriculum/policy versions, approved providers, course approvals and policy-dependent oversight. It sees only its authorised university scope.
- College Administration owns its student registry, programme/course delivery, enrolments, college-run activities, assessment coordination, credit ledger, recognition decisions, progression and student documents.
- External Learning Provider manages only its approved courses/offerings, its batches, participating students explicitly assigned to those offerings, attendance, evidence and completion/recognition submissions. It cannot edit a home college's student master or credit ledger.
- Evaluator/Mentor sees only assigned batches and evidence, applies assigned rubrics, records decisions and feedback, and cannot self-assign or alter institutional records.
- Student sees only their own profile, enrolments, learning activity, attendance, evidence, assessments, credit lifecycle, progression and authorised documents.

## First implementation sequence

1. Reconcile the phase status and create this recovery baseline on a dedicated branch.
2. Replace the current phase-label portal directory homepage with a polished product entry page and clear portal entry paths.
3. Inspect and standardise the shared shell and design tokens before redesigning individual portal pages.
4. Build a page inventory from every route and navigation item; mark each as working, partial, placeholder, broken or blocked by external configuration.
5. Implement the Platform, University and College dashboards and highest-frequency workflows before lower-frequency screens.
6. Complete Provider, Evaluator and Student journeys, including their cross-portal handoffs.
7. Run full browser journeys against a seeded synthetic tenant dataset; then move to security/performance and pilot gates.

## Acceptance checklist for every feature

- Correct portal, navigation label and route.
- Correct role and tenant scope enforced by the API.
- Complete read/create/update/review/approve/reject flow where applicable.
- Field validation and clear actionable errors.
- Loading, empty, error, success and permission-denied states.
- Responsive layout and keyboard/screen-reader usability.
- Audit events for sensitive or consequential changes.
- Unit, API/integration and browser tests appropriate to the workflow.
- No fabricated data, fake buttons, dead links or misleading completion badges.
- Documentation and roadmap status updated only after verification.

## Known constraints and external gates

The repository currently documents missing live Supabase verification, official ABC/APAAR integrations, production email provider configuration, full browser E2E, production security review and pilot acceptance. These cannot be marked complete by frontend code alone. External credentials, authority specifications, institution participation and approvals must be supplied by the owner.
