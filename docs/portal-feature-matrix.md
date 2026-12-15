# NCLMS Portal Feature Matrix

This matrix defines ownership boundaries. It is a product and navigation contract, not a claim that every listed screen is already implemented.

| Capability | Platform Admin | University | College | External Provider | Evaluator | Student |
|---|---|---|---|---|---|---|
| Platform institutions and global configuration | Manage | View permitted scope | View own identity | View own identity | — | — |
| University-college relationships | Manage platform setup | Manage within authority | View | — | — | — |
| Approved provider registry | Platform oversight | Approve/govern | View approved providers | Manage own profile/application | — | — |
| User, role and membership administration | Platform roles | University-scoped roles | College-scoped roles | Provider-scoped staff | No self-assignment | Own account/profile |
| Student master and identifiers | Support/audit only | Governed aggregate oversight | Manage own students | View only assigned learners | View assigned learners only | View/update permitted own fields |
| Programmes, curricula and policy versions | Platform configuration only | Govern | View/use approved versions | — | View assigned context | View own curriculum |
| Course master and approvals | Platform oversight | Approve/govern where authorised | Propose/manage local courses and offerings | Propose approved provider offerings | View assigned courses | Discover/view eligible courses |
| Course basket and enrolment | — | Policy oversight | Review/approve where policy requires | Manage provider batch roster only | View assigned roster | Select/apply/view own enrolment |
| Sessions and timetable | — | Oversight | Manage college-run sessions | Manage own approved sessions | View assigned sessions | View own timetable |
| Attendance and QR check-in | Audit oversight | Aggregate oversight | Manage/verify college sessions | Record provider-session attendance | Verify assigned evidence where authorised | Check in/view own attendance |
| Activity Bank and learning outcomes | Platform taxonomy configuration only | Govern taxonomy/policy | Create/manage local activities | Create/manage approved provider activities | Evaluate assigned submissions | Discover/participate/submit evidence |
| Learning journal and evidence | Audit under permission | Oversight where authorised | Review own student records | Submit evidence for own offering | Review assigned evidence | Create/view own journal and evidence |
| Rubrics, grading and moderation | — | Policy oversight | Coordinate/review according to policy | Submit completion evidence | Grade assigned work | View own results/feedback |
| Credit eligibility and ledger | Audit only | Govern rules and oversight | Verify/approve/post within authority | Submit completion/recognition request only | Recommend/assess, no ledger edit | View own credit lifecycle |
| Cross-institution recognition | — | Oversight/approval when policy requires | Home institution decision owner | Submit request/evidence | Assess assigned equivalence if appointed | Track own request |
| Progression, transfer and readmission | Audit oversight | Govern policy/oversight | Manage student lifecycle | — | — | Submit/track own requests |
| Certificates and documents | Platform verification tooling only | Authorised oversight | Issue/revoke within delegated authority | Course completion evidence only | — | View/download own authorised documents |
| Reports and exports | Platform aggregates | University scope | College scope | Own offering scope | Assigned scope | Own progress only |
| Audit logs | Platform-level authorised audit | University scope | College scope | Own actions/scope | Own decisions | Own activity history where appropriate |
| System settings | Global platform settings | University policy/settings | College operational settings | Provider profile/delivery settings | Personal preferences | Personal preferences |

## Non-negotiable boundaries

- A portal URL or institution slug is routing context, never proof of access.
- University users cannot browse unrelated universities; colleges cannot browse unrelated colleges.
- Providers cannot modify a home college's student master, assessment result or credit ledger.
- Evaluators cannot view unassigned batches or assign work to themselves.
- Students cannot view another student's records, even if they change a route or API identifier.
- Credit states must remain distinct: proposed/eligible, approved/awarded, recognised/accepted, applied to programme, and unallocated/surplus.
- Official ABC/APAAR/NAD actions are external authority workflows. NCLMS must not imply that a local ledger update is an official repository confirmation.
- All academic rules that vary by university, programme, curriculum version or academic year must be configurable and auditable.
