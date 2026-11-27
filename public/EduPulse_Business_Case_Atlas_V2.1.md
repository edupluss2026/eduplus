# EduPulse — Education Ecosystem Business Case Atlas
**Version:** 2.1 | **Export date:** 2026-11-25 | **Status:** Design specification / demonstration, not a deployed school backend.

**Source:** [GitHub Pages atlas](https://fsiab.github.io/edupulse-business-atlas/) · [V2.1 source commit](https://github.com/fsiab/edupulse-business-atlas/commit/d072f4fbd9f6dfa487145af05b1e0687a177c1d2). This Markdown preserves the V2 structured atlas and the V2.1 Journey Explorer operation steps and role-specific interaction text. The interactive browser controls are represented as static reference tables.

| Layer | Count |
| --- | --- |
| Foundations | 6 |
| Business models | 12 |
| Stakeholder groups | 12 |
| Feature groups / operations | 35 |
| Stakeholder-operation combinations | 167 |
| Data domains | 29 |
| Stakeholder handoffs | 23 |
| State-machine contracts | 7 |
| Event contracts | 28 |
| SQL fields | 469 |

## 1. Master ecosystem architecture
EduPulse connects foundations → business models → features, stakeholders and data evidence. Primary and secondary data edges run from the data domain to the feature. Handoff edges run from initiator to recipient; feature links identify the operation supporting the exchange. IDs are stable reference keys.

### Foundations
| ID | Foundation | Purpose | Enables |
| --- | --- | --- | --- |
| T01 | Identity & access | Tenant isolation, guardian links, permissions | F27, F33, F35 |
| T02 | Transactional data | PostgreSQL, constraints, migrations, recovery | F01, F35 |
| T03 | Workflow & events | State transitions, outbox, notification evidence | F01, F15, F27, F35 |
| T04 | Analytics & AI | SQL views first; explainability, human review | F26, F28, F29, F30, F31, F32 |
| T05 | Privacy & security | Purpose limitation, retention, access logging | F14, F33, F35 |
| T06 | Integrations & adoption | Imports, WhatsApp, ERP, support, accessibility | F17, F18, F34, F35 |

### Business models
| ID | Business | Proposed revenue model | Features |
| --- | --- | --- | --- |
| B01 | School operations | Subscription | F01, F02, F03, F04, F19, F20, F27, F34, F35 |
| B02 | Academic delivery | Subscription | F05, F06, F07, F08, F09, F10, F11, F12 |
| B03 | Learning support | Subscription / advanced module | F12, F13, F14, F28, F30 |
| B04 | Family engagement | Bundled school subscription | F04, F06, F07, F15, F16, F17, F18, F25, F27 |
| B05 | Institutional intelligence | Advanced module | F21, F22, F26, F28, F29, F31, F32 |
| B06 | Admissions & retention | Advanced module | F23, F15, F17, F28, F31 |
| B07 | Finance & payments | Integration / subscription | F24, F20, F29, F31, F35 |
| B08 | Procurement & resources | Subscription / partner integration | F19, F20, F35 |
| B09 | Implementation & training | One-time service | F05, F09, F34, F35 |
| B10 | Integration platform | Integration fee | F27, F33, F35 |
| B11 | Governance & assurance | Bundled foundation | F21, F27, F33, F35 |
| B12 | Benchmarking network | Advanced module; consent and aggregation gates | F21, F32, F33 |

## 2. Stakeholder register
| ID | Stakeholder | Purpose | Data | Payment | Success metric |
| --- | --- | --- | --- | --- | --- |
| A1 | School owners / head office | Fund and govern | Contracts, budget, capacity | School subscription payer | Margin, retention, outcomes |
| A2 | Principals / administrators | Coordinate daily operations | Approvals, cover, escalation | School payroll | Closure time, uncovered classes |
| A3 | Section heads / coordinators | Maintain teaching quality | Curriculum, review, supply | School payroll | Coverage, plan quality |
| A4 | Teachers | Deliver instruction and feedback | Lessons, attendance, assessment | School payroll | Time saved, mastery evidence |
| A5 | Students | Learn and participate | Submissions, feedback | Family pays tuition where applicable | Mastery, belonging, attendance |
| A6 | Parents / guardians | Support and choose schools | Consent, queries, feedback, payments | Tuition payer where applicable | Trust, resolution, continuity |
| A7 | Inclusion / counsellors | Provide targeted support | Restricted plans and reviews | School / authorized service payer | Support goal achievement |
| A8 | Accounts / HR | Manage money and staff | Ledger, HR and approvals | School payroll | Collections, reconciliation |
| A9 | Suppliers / publishers | Provide goods and content | Catalog, quote, delivery, license | School pays vendor | Fulfillment, cost, quality |
| A10 | Regulators / exam boards | Set standards and verify compliance | Standards, exam rules, reporting | Statutory fees where applicable | Compliance, comparability |
| A11 | Technology / payment providers | Enable integrations | Delivery receipts, settlement, sync logs | School / EduPulse pays fees | Reliability, cost, data protection |
| A12 | EduPulse operator | Provide platform and implementation | Usage, contracts, support | School pays EduPulse | ARR, gross margin, churn |

## 3. Stakeholder ecosystems
### Parent
**Goal:** Understand progress, obtain timely support and make informed school decisions.

**Journeys:**

1. Discover school → apply → enroll
2. Receive child updates → ask questions → resolve
3. Review learning support → participate → review outcomes
4. Pay fees → reconcile → renew or leave

**Value:** Visibility and reduced uncertainty; school gains trust and retention.  
**Economics:** School-funded access; optional services only with explicit consent and no paywall on essential records.  
**Risk:** Privacy, unequal access, notification overload, disputed records.  

**Associated feature IDs:** F04, F06, F07, F11, F12, F13, F14, F15, F16, F17, F23, F24, F25, F27, F28, F30, F33, F34, F35

### School
**Goal:** Improve outcomes, service quality, capacity and sustainable operating margins.

**Journeys:**

1. Plan capacity → acquire students → enroll
2. Allocate people and resources → deliver education
3. Monitor exceptions → assign and verify actions
4. Reconcile finances → benchmark → improve

**Value:** Lower administrative cost, stronger retention, measurable governance.  
**Economics:** Institution pays subscription plus implementation; optional integrations and advanced analytics.  
**Risk:** Poor source data, metric gaming, implementation load, punitive scoring.  

**Associated feature IDs:** F01, F02, F03, F04, F05, F06, F07, F08, F09, F13, F14, F15, F16, F19, F20, F21, F22, F23, F24, F25, F26, F27, F28, F29, F31, F32, F33, F34, F35

### Teacher
**Goal:** Spend less time administering and more time teaching effectively.

**Journeys:**

1. Plan → deliver → observe
2. Assign → assess → give feedback
3. Identify learning needs → intervene → review
4. Communicate → reflect → develop professionally

**Value:** Reduced duplication, better evidence and targeted support.  
**Economics:** Employer-funded tool; prove time savings before expanding mandatory workflows.  
**Risk:** Surveillance, workload growth, biased performance comparisons.  

**Associated feature IDs:** F01, F02, F03, F04, F05, F06, F07, F08, F09, F10, F11, F12, F13, F14, F15, F16, F19, F22, F26, F27, F28, F30, F33, F34, F35

### Student
**Goal:** Learn safely with appropriate support, feedback and agency.

**Journeys:**

1. Attend → access learning tasks
2. Submit work → receive feedback
3. Build mastery → request support
4. Review progress → celebrate achievements

**Value:** Timely feedback, tailored support and continuity.  
**Economics:** No direct monetization of child data; core access bundled with school subscription.  
**Risk:** Stigma, exposure of sensitive data, automated labeling, accessibility barriers.  

**Associated feature IDs:** F03, F04, F06, F07, F10, F11, F12, F13, F14, F18, F25, F27, F28, F30, F33, F34, F35

## 4. Operation and feature register
| ID | Operation | Status | Owner | Output | KPI | Primary | Secondary | Ecosystems |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F01 | Principal Aaj / escalation queue | Demo | Principal | Prioritized work queue, closure evidence | Overdue actions; median closure time | D04, D05, D08, D14 | D02, D03, D11, D17 | School, Teacher |
| F02 | Teacher attendance and leave | Demo; leave balance missing | HR / Principal | Absence and approved leave gaps | Attendance completeness | D03 | D04, D22 | School, Teacher |
| F03 | Timetable and substitute cover | Demo | Principal | Approved cover assignment and notification | Uncovered periods; cover time | D04, D05 | D03, D22 | School, Teacher, Student |
| F04 | Student attendance | Demo | Teacher | Attendance alerts and follow-up | Attendance rate; correction rate | D02 | D01, D04 | School, Teacher, Student, Parent |
| F05 | Teacher daily workflow | Demo | Teacher | Daily task sequence | Administrative minutes; completion | D07, D08, D02 | D04, D06, D10 | Teacher, School |
| F06 | Homework and overdue checks | Demo | Teacher / Principal | Submission/check reminders and escalation | On-time check rate | D08 | D02, D04, D14 | Teacher, Student, Parent, School |
| F07 | Tests, results and scanned paper suggestions | Demo; OCR not verified | Teacher | Teacher-confirmed results | Marking turnaround; error rate | D09 | D06, D10 | Teacher, Student, Parent, School |
| F08 | Curriculum coverage and milestones | Demo | Academic coordinator | Coverage gap by grade/objective | Delivered objectives / due objectives | D06, D07 | D04, D09 | School, Teacher |
| F09 | Weekly lesson planning and approvals | Demo | Section head | Draft, approval, reflection | Approval turnaround; delivery rate | D07 | D06, D10 | Teacher, School |
| F10 | Flexible day plan and grouping | Demo | Teacher | Suggested differentiated teaching groups | Objective mastery change | D07, D10 | D06, D09, D11 | Teacher, Student |
| F11 | Montessori flow and milestones | Demo | Montessori teacher | Daily observation and weekly plan | Milestone evidence completeness | D10, D07 | D06, D16 | Teacher, Student, Parent |
| F12 | Learning record and observations | Demo | Teacher | Evidence-backed objective status | Evidence completeness; inter-rater agreement | D10 | D09, D08 | Teacher, Student, Parent |
| F13 | Falling behind and interventions | Demo rules; AI proposed | Section head | Support plan, approval and review | Target attainment; review completion | D11, D10, D09 | D02, D08, D13 | School, Teacher, Student, Parent |
| F14 | Behaviour and inclusion | Demo | Inclusion lead | Support actions and review | Review completion; repeat incidents | D12, D13 | D10, D11, D14 | School, Teacher, Student, Parent |
| F15 | Parent queries and messaging | Demo; WhatsApp simulated | Principal / Teacher | Routing, answer, escalation and feedback | Resolution SLA; satisfaction | D14 | D01, D15, D24 | Parent, School, Teacher |
| F16 | Meetings and visits | Demo | School administrator | Booking and follow-up | Meeting completion | D15 | D14, D01 | Parent, Teacher, School |
| F17 | Parent portal | Demo | Parent liaison | Child updates and payment visibility | Active guardians; query resolution | D01, D02, D08, D09, D18 | D10, D14, D15 | Parent |
| F18 | Student portal | Demo | Student / Teacher | Timetable, tasks and feedback | Task completion; engagement | D04, D08, D09 | D06, D11, D23 | Student |
| F19 | Supplies and stock | Demo | Coordinator | Issue items or reorder | Stockout rate; fulfillment time | D16 | D07, D17 | School, Teacher |
| F20 | Purchase approvals | Demo | Principal / Finance | Approved order and receipt | Cycle time; budget variance | D17 | D16, D21 | School |
| F21 | Leadership KPIs and branch comparison | Demo | Head office | Evidence-backed branch dashboard | KPI freshness; variance | D02, D07, D08, D09, D14, D19, D21 | D20, D22, D24 | School |
| F22 | Teacher quality and increment suggestion | Demo; high risk | HR / Principal | Evidence summary for human review | Review agreement; appeal rate | D07, D08, D22 | D09, D10, D24 | School, Teacher |
| F23 | Admissions and seats | Demo | Admissions lead | Funnel and capacity planning | Conversion; seat utilization | D19, D20 | D27, D14 | School, Parent |
| F24 | Fees and follow-up | Demo; ERPNext pending | Accounts | Balances and reminders | Collection rate; overdue balance | D18 | D21, D14 | School, Parent |
| F25 | Activities and certificates | Demo | Activities lead | Participation record | Participation rate | D23 | D01, D14 | Student, Parent, School |
| F26 | Ask EduPulse and automated reports | Demo; production unverified | Head office | Permission-aware answers with provenance | Answer accuracy; access violations | D02, D04, D08, D14, D21 | D28 | School, Teacher |
| F27 | Audit and notifications | Demo; production pending | Data steward | Traceable action and access trail | Audit coverage; unauthorized events | D28, D14 | D25 | School, Teacher, Parent, Student |
| F28 | Predictive intelligence | Proposed | Data science / school lead | Calibrated risk signals; human review | Precision, recall, calibration, subgroup errors | D02, D08, D09, D10, D18, D19, D22 | D24, D25, D11 | School, Teacher, Student, Parent |
| F29 | Institutional digital twin | Proposed | Head office / Finance | Capacity, staffing and margin scenarios | Forecast error; scenario accuracy | D04, D19, D20, D21, D22 | D02, D07, D16, D17 | School |
| F30 | Personalized learning profile | Proposed | Academic lead | Longitudinal mastery and next steps | Mastery gain; teacher override | D09, D10, D11 | D06, D08, D02, D13 | Student, Teacher, Parent |
| F31 | Commercial intelligence | Proposed | Owner / Finance | Admissions, retention, margin and acquisition | Retention; contribution margin; CAC payback | D19, D18, D21, D29 | D20, D24, D25, D27 | School |
| F32 | External benchmarking | Proposed | Data steward | Comparable anonymized cohort indicators | Comparable coverage; sample adequacy | D26 | D09, D21, D24, D27 | School |
| F33 | Data governance | Proposed expansion | Data protection lead | Consent, retention, access and lineage | Access violations; deletion SLA | D28, D01 | D25, D14 | School, Parent, Teacher, Student |
| F34 | Frictionless adoption | Proposed expansion | Product / implementation | Import, single entry, workflow simplification | Minutes saved; active usage | D25 | D24, D07, D08, D14 | School, Teacher, Parent, Student |
| F35 | Production platform and integration | Not built per overview | Engineering | Real auth, database, backup, imports, ERPNext and WhatsApp | Restore test; sync errors; uptime | D01, D28 | D04, D18, D21, D22, D14 | School, Parent, Teacher, Student |

## 5. Journey Explorer — complete operation specification
For every operation: validate tenant, role, linked child or assigned record, publication status and purpose; audit sensitive access. Only authorized fields should be shown. The atlas combines presentation and actions in role-specific interaction contracts; it does not establish separate tested UI schemas for all roles. Record actor, tenant, entity, timestamp, state transition, notification outcome and authorized closure. All interactions remain proposed design contracts.

### Stakeholder-to-operation index
| Stakeholder | Operations |
| --- | --- |
| A1 — School owners / head office | F08, F21, F22, F23, F24, F26, F27, F28, F29, F31, F32, F33, F34, F35 |
| A2 — Principals / administrators | F01, F02, F03, F04, F05, F06, F07, F08, F09, F13, F14, F15, F16, F19, F20, F21, F22, F23, F24, F25, F26, F27, F28, F29, F31, F32, F33, F34, F35 |
| A3 — Section heads / coordinators | F01, F03, F04, F05, F06, F07, F08, F09, F10, F11, F12, F13, F14, F16, F19, F20, F21, F22, F25, F26, F27, F28, F30, F33, F34, F35 |
| A4 — Teachers | F01, F02, F03, F04, F05, F06, F07, F08, F09, F10, F11, F12, F13, F14, F15, F16, F19, F22, F25, F26, F27, F28, F30, F33, F34, F35 |
| A5 — Students | F03, F04, F06, F07, F10, F11, F12, F13, F14, F18, F25, F27, F28, F30, F33, F34, F35 |
| A6 — Parents / guardians | F04, F06, F07, F11, F12, F13, F14, F15, F16, F17, F23, F24, F25, F27, F28, F30, F33, F34, F35 |
| A7 — Inclusion / counsellors | F13, F14, F16, F27, F28, F30, F33 |
| A8 — Accounts / HR | F01, F02, F15, F20, F21, F22, F23, F24, F27, F28, F29, F31, F33, F34, F35 |
| A9 — Suppliers / publishers | F19, F20 |
| A10 — Regulators / exam boards | F08, F32, F33 |
| A11 — Technology / payment providers | F24, F27, F33, F35 |
| A12 — EduPulse operator | F27, F32, F33, F34, F35 |

### F01 — Principal Aaj / escalation queue
**Owner:** Principal  
**Status:** Demo  
**Output:** Prioritized work queue, closure evidence  
**KPI:** Overdue actions; median closure time

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D04 — Timetable | Approved school timetable | Teacher availability; room capacity; calendar | periods;staff_assignments |
| Primary | D05 — Cover | Principal-approved cover assignment | Staff attendance; timetable; teacher workload | cover_assignments |
| Primary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |
| Primary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |
| Secondary | D02 — Attendance | Teacher roll call / authorized attendance device | Parent absence note; timetable; access logs | student_attendance |
| Secondary | D03 — Staff attendance | HR attendance and approved leave | Timetable; substitute records | staff_attendance;leave_requests |
| Secondary | D11 — Intervention | Approved individual learning plan and review | Assessment; observation; attendance; family input | interventions;intervention_evidence;intervention_reviews |
| Secondary | D17 — Procurement | Approved purchase order and receipt | Supplier quote; stock request; invoice | purchase_orders |

**Processing and release:** Exception detected → Assign action → Notify owner → Verify completion

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Review queue and assign or close actions |
| A3 — Section heads / coordinators | Review academic exceptions and return for correction |
| A4 — Teachers | Complete assigned action and attach evidence |
| A8 — Accounts / HR | Resolve assigned finance or HR exception |

**SQL input tables:** periods;staff_assignments;cover_assignments;homework;homework_records;parent_queries;query_replies;notifications;actions  
**Supporting tables:** student_attendance;staff_attendance;leave_requests;interventions;intervention_evidence;intervention_reviews;purchase_orders  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Teachers | Principals / administrators | Open action / evidence | Action closure |

### F02 — Teacher attendance and leave
**Owner:** HR / Principal  
**Status:** Demo; leave balance missing  
**Output:** Absence and approved leave gaps  
**KPI:** Attendance completeness

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D03 — Staff attendance | HR attendance and approved leave | Timetable; substitute records | staff_attendance;leave_requests |
| Secondary | D04 — Timetable | Approved school timetable | Teacher availability; room capacity; calendar | periods;staff_assignments |
| Secondary | D22 — HR | HR master and verified employment events | Attendance; training; exit interview | hr_records;staff_assignments |

**Processing and release:** Record attendance or leave → Verify request → Approve or reject → Open cover gap

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Review absence and approve leave |
| A4 — Teachers | View own attendance, request leave or correction |
| A8 — Accounts / HR | Verify staff record and approved leave |

**SQL input tables:** staff_attendance;leave_requests  
**Supporting tables:** periods;staff_assignments;hr_records  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F03 — Timetable and substitute cover
**Owner:** Principal  
**Status:** Demo  
**Output:** Approved cover assignment and notification  
**KPI:** Uncovered periods; cover time

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D04 — Timetable | Approved school timetable | Teacher availability; room capacity; calendar | periods;staff_assignments |
| Primary | D05 — Cover | Principal-approved cover assignment | Staff attendance; timetable; teacher workload | cover_assignments |
| Secondary | D03 — Staff attendance | HR attendance and approved leave | Timetable; substitute records | staff_attendance;leave_requests |
| Secondary | D22 — HR | HR master and verified employment events | Attendance; training; exit interview | hr_records;staff_assignments |

**Processing and release:** Read timetable → Identify uncovered period → Suggest cover → Approve and notify

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | View coverage board and assign substitute |
| A3 — Section heads / coordinators | Review section timetable and flag conflict |
| A4 — Teachers | View own timetable and accept cover |
| A5 — Students | View own class timetable changes |

**SQL input tables:** periods;staff_assignments;cover_assignments  
**Supporting tables:** staff_attendance;leave_requests;hr_records;staff_assignments  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F04 — Student attendance
**Owner:** Teacher  
**Status:** Demo  
**Output:** Attendance alerts and follow-up  
**KPI:** Attendance rate; correction rate

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D02 — Attendance | Teacher roll call / authorized attendance device | Parent absence note; timetable; access logs | student_attendance |
| Secondary | D01 — Identity | School registrar / verified enrollment record | Parent submission; identity verification provider | people;memberships;sections;enrollments;guardian_links |
| Secondary | D04 — Timetable | Approved school timetable | Teacher availability; room capacity; calendar | periods;staff_assignments |

**Processing and release:** Capture roll call → Validate enrollment → Confirm or correct → Publish permitted attendance → Follow up

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Review attendance exceptions and assign follow-up |
| A3 — Section heads / coordinators | Review section attendance trends |
| A4 — Teachers | Record and correct class attendance |
| A5 — Students | View own attendance and request correction |
| A6 — Parents / guardians | View linked child's attendance, explain absence, contact teacher |

**SQL input tables:** student_attendance  
**Supporting tables:** people;memberships;sections;enrollments;guardian_links;periods;staff_assignments  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Teachers | Parents / guardians | Attendance and learning evidence | Delivery log |

### F05 — Teacher daily workflow
**Owner:** Teacher  
**Status:** Demo  
**Output:** Daily task sequence  
**KPI:** Administrative minutes; completion

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D07 — Lesson | Teacher-authored approved lesson plan and delivery log | Curriculum; observation; peer review | lesson_plans;lesson_sessions;lesson_participants |
| Primary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |
| Primary | D02 — Attendance | Teacher roll call / authorized attendance device | Parent absence note; timetable; access logs | student_attendance |
| Secondary | D04 — Timetable | Approved school timetable | Teacher availability; room capacity; calendar | periods;staff_assignments |
| Secondary | D06 — Curriculum | School-approved scheme of work | Official curriculum standards; publisher material | objectives |
| Secondary | D10 — Observation | Teacher recorded classroom observation | Student work; parent observations; specialist notes | observations |

**Processing and release:** Load timetable → Record attendance → Deliver lesson → Set homework → Complete report

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Review overdue tasks |
| A3 — Section heads / coordinators | Review section progress and coach |
| A4 — Teachers | Record attendance, lesson, homework and report |

**SQL input tables:** lesson_plans;lesson_sessions;lesson_participants;homework;homework_records;student_attendance  
**Supporting tables:** periods;staff_assignments;objectives;observations  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F06 — Homework and overdue checks
**Owner:** Teacher / Principal  
**Status:** Demo  
**Output:** Submission/check reminders and escalation  
**KPI:** On-time check rate

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |
| Secondary | D02 — Attendance | Teacher roll call / authorized attendance device | Parent absence note; timetable; access logs | student_attendance |
| Secondary | D04 — Timetable | Approved school timetable | Teacher availability; room capacity; calendar | periods;staff_assignments |
| Secondary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |

**Processing and release:** Set assignment → Submit work → Check submission → Publish feedback → Escalate overdue or repeated misses

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Review homework board and follow up |
| A3 — Section heads / coordinators | Review section completion and gaps |
| A4 — Teachers | Set, check, return work and remind |
| A5 — Students | View tasks, submit and ask teacher |
| A6 — Parents / guardians | View child's homework and feedback, support completion or contact teacher |

**SQL input tables:** homework;homework_records  
**Supporting tables:** student_attendance;periods;staff_assignments;parent_queries;query_replies;notifications;actions  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Teachers | Students | Learning task and submission | Homework record |

### F07 — Tests, results and scanned paper suggestions
**Owner:** Teacher  
**Status:** Demo; OCR not verified  
**Output:** Teacher-confirmed results  
**KPI:** Marking turnaround; error rate

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D09 — Assessment | Teacher-confirmed marks and rubric | Scanned paper; OCR suggestion; moderation | assessments;assessment_items;assessment_results |
| Secondary | D06 — Curriculum | School-approved scheme of work | Official curriculum standards; publisher material | objectives |
| Secondary | D10 — Observation | Teacher recorded classroom observation | Student work; parent observations; specialist notes | observations |

**Processing and release:** Student completes assessment → Teacher records marks or checks OCR suggestion → Verify against rubric → Authorize release → Publish result → Review queries or corrections

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | View aggregate trends and resolve escalated disputes |
| A3 — Section heads / coordinators | Moderate results and review corrections |
| A4 — Teachers | Mark, verify, release under policy and answer query |
| A5 — Students | View own released marks and request feedback |
| A6 — Parents / guardians | View linked child's released marks, grade, trend and feedback; ask teacher, request mark review or meeting |

**SQL input tables:** assessments;assessment_items;assessment_results  
**Supporting tables:** objectives;observations  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Students | Teachers | Responses and marks | Confirmed result |

**Illustrative parent/student result display:** Mathematics · Term assessment · 78/100 · Released · Previous comparable assessment 71/100 · Teacher feedback: Practice fractions and multi-step problems. Synthetic example, not live data.

**Linked operations:** F15 Parent query → teacher response → principal escalation if overdue; F16 Meeting request → confirmation; F13 Learning gap → approved support plan.

### F08 — Curriculum coverage and milestones
**Owner:** Academic coordinator  
**Status:** Demo  
**Output:** Coverage gap by grade/objective  
**KPI:** Delivered objectives / due objectives

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D06 — Curriculum | School-approved scheme of work | Official curriculum standards; publisher material | objectives |
| Primary | D07 — Lesson | Teacher-authored approved lesson plan and delivery log | Curriculum; observation; peer review | lesson_plans;lesson_sessions;lesson_participants |
| Secondary | D04 — Timetable | Approved school timetable | Teacher availability; room capacity; calendar | periods;staff_assignments |
| Secondary | D09 — Assessment | Teacher-confirmed marks and rubric | Scanned paper; OCR suggestion; moderation | assessments;assessment_items;assessment_results |

**Processing and release:** Approve objectives → Record lesson delivery → Calculate coverage → Review gaps

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Compare branch coverage and set target |
| A2 — Principals / administrators | Review campus gaps and assign action |
| A3 — Section heads / coordinators | Maintain objectives and remind teachers |
| A4 — Teachers | Record delivered objective and flag delay |
| A10 — Regulators / exam boards | Provide standards and receive authorized aggregate report |

**SQL input tables:** objectives;lesson_plans;lesson_sessions;lesson_participants  
**Supporting tables:** periods;staff_assignments;assessments;assessment_items;assessment_results  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Regulators / exam boards | School owners / head office | Curriculum / reporting requirements | Official requirements |

### F09 — Weekly lesson planning and approvals
**Owner:** Section head  
**Status:** Demo  
**Output:** Draft, approval, reflection  
**KPI:** Approval turnaround; delivery rate

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D07 — Lesson | Teacher-authored approved lesson plan and delivery log | Curriculum; observation; peer review | lesson_plans;lesson_sessions;lesson_participants |
| Secondary | D06 — Curriculum | School-approved scheme of work | Official curriculum standards; publisher material | objectives |
| Secondary | D10 — Observation | Teacher recorded classroom observation | Student work; parent observations; specialist notes | observations |

**Processing and release:** Draft plan from curriculum → Submit → Approve or return → Deliver → Reflect

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Review overdue approvals |
| A3 — Section heads / coordinators | Review plan and approve or return |
| A4 — Teachers | Draft, edit, submit and record reflection |

**SQL input tables:** lesson_plans;lesson_sessions;lesson_participants  
**Supporting tables:** objectives;observations  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Section heads / coordinators | Teachers | Objectives and approved plan | Approval and reflection |

### F10 — Flexible day plan and grouping
**Owner:** Teacher  
**Status:** Demo  
**Output:** Suggested differentiated teaching groups  
**KPI:** Objective mastery change

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D07 — Lesson | Teacher-authored approved lesson plan and delivery log | Curriculum; observation; peer review | lesson_plans;lesson_sessions;lesson_participants |
| Primary | D10 — Observation | Teacher recorded classroom observation | Student work; parent observations; specialist notes | observations |
| Secondary | D06 — Curriculum | School-approved scheme of work | Official curriculum standards; publisher material | objectives |
| Secondary | D09 — Assessment | Teacher-confirmed marks and rubric | Scanned paper; OCR suggestion; moderation | assessments;assessment_items;assessment_results |
| Secondary | D11 — Intervention | Approved individual learning plan and review | Assessment; observation; attendance; family input | interventions;intervention_evidence;intervention_reviews |

**Processing and release:** Collect evidence → Suggest grouping → Teacher reviews → Deliver activity → Review mastery

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A3 — Section heads / coordinators | Review teaching strategy and coach |
| A4 — Teachers | Accept or override grouping and assign activity |
| A5 — Students | View own assigned activity and ask for help |

**SQL input tables:** lesson_plans;lesson_sessions;lesson_participants;observations  
**Supporting tables:** objectives;assessments;assessment_items;assessment_results;interventions;intervention_evidence;intervention_reviews  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F11 — Montessori flow and milestones
**Owner:** Montessori teacher  
**Status:** Demo  
**Output:** Daily observation and weekly plan  
**KPI:** Milestone evidence completeness

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D10 — Observation | Teacher recorded classroom observation | Student work; parent observations; specialist notes | observations |
| Primary | D07 — Lesson | Teacher-authored approved lesson plan and delivery log | Curriculum; observation; peer review | lesson_plans;lesson_sessions;lesson_participants |
| Secondary | D06 — Curriculum | School-approved scheme of work | Official curriculum standards; publisher material | objectives |
| Secondary | D16 — Inventory | Stock transaction ledger / physical count | Teacher request; supplier invoice | inventory_items;stock_movements;supply_requests |

**Processing and release:** Plan daily activity → Observe milestone → Record evidence → Share approved progress

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A3 — Section heads / coordinators | Review milestone coverage |
| A4 — Teachers | Record observation and plan next activity |
| A5 — Students | Participate in own age-appropriate activities |
| A6 — Parents / guardians | View child's shared milestones and ask teacher |

**SQL input tables:** observations;lesson_plans;lesson_sessions;lesson_participants  
**Supporting tables:** objectives;inventory_items;stock_movements;supply_requests  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F12 — Learning record and observations
**Owner:** Teacher  
**Status:** Demo  
**Output:** Evidence-backed objective status  
**KPI:** Evidence completeness; inter-rater agreement

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D10 — Observation | Teacher recorded classroom observation | Student work; parent observations; specialist notes | observations |
| Secondary | D09 — Assessment | Teacher-confirmed marks and rubric | Scanned paper; OCR suggestion; moderation | assessments;assessment_items;assessment_results |
| Secondary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |

**Processing and release:** Observe objective → Record evidence and stage → Validate → Share permitted progress

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A3 — Section heads / coordinators | Review learning evidence |
| A4 — Teachers | Record, correct and share approved observations |
| A5 — Students | Review own goals and ask for help |
| A6 — Parents / guardians | View shared objective status and support learning |

**SQL input tables:** observations  
**Supporting tables:** assessments;assessment_items;assessment_results;homework;homework_records  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Students | Parents / guardians | Child learning record | Access audit |

### F13 — Falling behind and interventions
**Owner:** Section head  
**Status:** Demo rules; AI proposed  
**Output:** Support plan, approval and review  
**KPI:** Target attainment; review completion

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D11 — Intervention | Approved individual learning plan and review | Assessment; observation; attendance; family input | interventions;intervention_evidence;intervention_reviews |
| Primary | D10 — Observation | Teacher recorded classroom observation | Student work; parent observations; specialist notes | observations |
| Primary | D09 — Assessment | Teacher-confirmed marks and rubric | Scanned paper; OCR suggestion; moderation | assessments;assessment_items;assessment_results |
| Secondary | D02 — Attendance | Teacher roll call / authorized attendance device | Parent absence note; timetable; access logs | student_attendance |
| Secondary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |
| Secondary | D13 — Inclusion | Authorized specialist support plan | Teacher evidence; guardian consent; external assessment | inclusion_plans |

**Processing and release:** Identify evidence gap → Propose plan → Approve → Deliver support → Review baseline and target → Adapt or close

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Review overdue support actions |
| A3 — Section heads / coordinators | Approve and review plan |
| A4 — Teachers | Propose, deliver and record outcomes |
| A5 — Students | View own approved targets and seek help |
| A6 — Parents / guardians | View approved child goals, provide context and request meeting |
| A7 — Inclusion / counsellors | Review authorized referral and recommend accommodation |

**SQL input tables:** interventions;intervention_evidence;intervention_reviews;observations;assessments;assessment_items;assessment_results  
**Supporting tables:** student_attendance;homework;homework_records;inclusion_plans  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Teachers | Inclusion / counsellors | Restricted evidence and support plan | Approved plan |
| Inclusion / counsellors | Teachers | Targets and reviewed outcomes | Review evidence |

### F14 — Behaviour and inclusion
**Owner:** Inclusion lead  
**Status:** Demo  
**Output:** Support actions and review  
**KPI:** Review completion; repeat incidents

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D12 — Behaviour | Authorized incident report | Student/parent account; witness notes | behaviour_records |
| Primary | D13 — Inclusion | Authorized specialist support plan | Teacher evidence; guardian consent; external assessment | inclusion_plans |
| Secondary | D10 — Observation | Teacher recorded classroom observation | Student work; parent observations; specialist notes | observations |
| Secondary | D11 — Intervention | Approved individual learning plan and review | Assessment; observation; attendance; family input | interventions;intervention_evidence;intervention_reviews |
| Secondary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |

**Processing and release:** Record authorized incident → Human review → Consent where needed → Support action → Review

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Review restricted case and appeal |
| A3 — Section heads / coordinators | Coordinate authorized follow-up |
| A4 — Teachers | Report incident and implement support |
| A5 — Students | Provide own account and seek help |
| A6 — Parents / guardians | View approved child information and request review |
| A7 — Inclusion / counsellors | Maintain restricted support plan |

**SQL input tables:** behaviour_records;inclusion_plans  
**Supporting tables:** observations;interventions;intervention_evidence;intervention_reviews;parent_queries;query_replies;notifications;actions  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F15 — Parent queries and messaging
**Owner:** Principal / Teacher  
**Status:** Demo; WhatsApp simulated  
**Output:** Routing, answer, escalation and feedback  
**KPI:** Resolution SLA; satisfaction

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |
| Secondary | D01 — Identity | School registrar / verified enrollment record | Parent submission; identity verification provider | people;memberships;sections;enrollments;guardian_links |
| Secondary | D15 — Meetings | Confirmed meeting/visit record | Calendar; messages | meetings |
| Secondary | D24 — Feedback | Direct survey response or query rating | Interview; support ticket; complaint | feedback |

**Processing and release:** Create query → Route topic → Assign → Reply → Notify → Escalate if overdue → Close

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Review escalations and reassign |
| A4 — Teachers | Reply to learning or behaviour query |
| A6 — Parents / guardians | Create query, track replies, rate or request follow-up |
| A8 — Accounts / HR | Respond to assigned fee query |

**SQL input tables:** parent_queries;query_replies;notifications;actions  
**Supporting tables:** people;memberships;sections;enrollments;guardian_links;meetings;feedback  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Parents / guardians | Teachers | Query and response | Query tracker |

### F16 — Meetings and visits
**Owner:** School administrator  
**Status:** Demo  
**Output:** Booking and follow-up  
**KPI:** Meeting completion

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D15 — Meetings | Confirmed meeting/visit record | Calendar; messages | meetings |
| Secondary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |
| Secondary | D01 — Identity | School registrar / verified enrollment record | Parent submission; identity verification provider | people;memberships;sections;enrollments;guardian_links |

**Processing and release:** Request meeting → Check availability → Confirm → Meet → Record agreed actions

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Confirm or reschedule meeting |
| A3 — Section heads / coordinators | Join academic review |
| A4 — Teachers | Accept and record agreed action |
| A6 — Parents / guardians | Request, reschedule and view shared outcomes |
| A7 — Inclusion / counsellors | Join authorized support review |

**SQL input tables:** meetings  
**Supporting tables:** parent_queries;query_replies;notifications;actions;people;memberships;sections;enrollments;guardian_links  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F17 — Parent portal
**Owner:** Parent liaison  
**Status:** Demo  
**Output:** Child updates and payment visibility  
**KPI:** Active guardians; query resolution

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D01 — Identity | School registrar / verified enrollment record | Parent submission; identity verification provider | people;memberships;sections;enrollments;guardian_links |
| Primary | D02 — Attendance | Teacher roll call / authorized attendance device | Parent absence note; timetable; access logs | student_attendance |
| Primary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |
| Primary | D09 — Assessment | Teacher-confirmed marks and rubric | Scanned paper; OCR suggestion; moderation | assessments;assessment_items;assessment_results |
| Primary | D18 — Fees | Finance ledger / reconciled payment record | Bank/payment gateway; invoice; parent query | fee_invoices;fee_payments |
| Secondary | D10 — Observation | Teacher recorded classroom observation | Student work; parent observations; specialist notes | observations |
| Secondary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |
| Secondary | D15 — Meetings | Confirmed meeting/visit record | Calendar; messages | meetings |

**Processing and release:** Verify guardian link → Read authorized child records → Filter published fields → Display → Route action

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A6 — Parents / guardians | Switch linked child, inspect attendance, homework, results and fees; raise query or request meeting |

**SQL input tables:** people;memberships;sections;enrollments;guardian_links;student_attendance;homework;homework_records;assessments;assessment_items;assessment_results;fee_invoices;fee_payments  
**Supporting tables:** observations;parent_queries;query_replies;notifications;actions;meetings  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F18 — Student portal
**Owner:** Student / Teacher  
**Status:** Demo  
**Output:** Timetable, tasks and feedback  
**KPI:** Task completion; engagement

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D04 — Timetable | Approved school timetable | Teacher availability; room capacity; calendar | periods;staff_assignments |
| Primary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |
| Primary | D09 — Assessment | Teacher-confirmed marks and rubric | Scanned paper; OCR suggestion; moderation | assessments;assessment_items;assessment_results |
| Secondary | D06 — Curriculum | School-approved scheme of work | Official curriculum standards; publisher material | objectives |
| Secondary | D11 — Intervention | Approved individual learning plan and review | Assessment; observation; attendance; family input | interventions;intervention_evidence;intervention_reviews |
| Secondary | D23 — Activities | Approved participation/certificate record | Teacher nomination; event attendance | activities;activity_participants |

**Processing and release:** Verify student identity → Read own records → Display → Submit or request help

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A5 — Students | View timetable, submit homework, review feedback and ask teacher |

**SQL input tables:** periods;staff_assignments;homework;homework_records;assessments;assessment_items;assessment_results  
**Supporting tables:** objectives;interventions;intervention_evidence;intervention_reviews;activities;activity_participants  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F19 — Supplies and stock
**Owner:** Coordinator  
**Status:** Demo  
**Output:** Issue items or reorder  
**KPI:** Stockout rate; fulfillment time

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D16 — Inventory | Stock transaction ledger / physical count | Teacher request; supplier invoice | inventory_items;stock_movements;supply_requests |
| Secondary | D07 — Lesson | Teacher-authored approved lesson plan and delivery log | Curriculum; observation; peer review | lesson_plans;lesson_sessions;lesson_participants |
| Secondary | D17 — Procurement | Approved purchase order and receipt | Supplier quote; stock request; invoice | purchase_orders |

**Processing and release:** Request items → Check stock → Issue or reorder → Update ledger → Notify

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Review stock exceptions |
| A3 — Section heads / coordinators | Issue stock and reconcile |
| A4 — Teachers | Request items and confirm receipt |
| A9 — Suppliers / publishers | Respond to authorized purchase request |

**SQL input tables:** inventory_items;stock_movements;supply_requests  
**Supporting tables:** lesson_plans;lesson_sessions;lesson_participants;purchase_orders  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Teachers | Section heads / coordinators | Item and quantity | Issue record |

### F20 — Purchase approvals
**Owner:** Principal / Finance  
**Status:** Demo  
**Output:** Approved order and receipt  
**KPI:** Cycle time; budget variance

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D17 — Procurement | Approved purchase order and receipt | Supplier quote; stock request; invoice | purchase_orders |
| Secondary | D16 — Inventory | Stock transaction ledger / physical count | Teacher request; supplier invoice | inventory_items;stock_movements;supply_requests |
| Secondary | D21 — Finance | General ledger and payroll allocations | Fees, procurement, bank reconciliation | finance_entries |

**Processing and release:** Prepare purchase → Approve → Order → Receive → Reconcile

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Approve or reject purchase |
| A3 — Section heads / coordinators | Request order and record receipt |
| A8 — Accounts / HR | Verify invoice and reconcile |
| A9 — Suppliers / publishers | Quote, fulfill and provide invoice |

**SQL input tables:** purchase_orders  
**Supporting tables:** inventory_items;stock_movements;supply_requests;finance_entries  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Section heads / coordinators | Principals / administrators | Purchase request | Approved order |
| Principals / administrators | Suppliers / publishers | Purchase order / goods | Receipt and invoice |

### F21 — Leadership KPIs and branch comparison
**Owner:** Head office  
**Status:** Demo  
**Output:** Evidence-backed branch dashboard  
**KPI:** KPI freshness; variance

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D02 — Attendance | Teacher roll call / authorized attendance device | Parent absence note; timetable; access logs | student_attendance |
| Primary | D07 — Lesson | Teacher-authored approved lesson plan and delivery log | Curriculum; observation; peer review | lesson_plans;lesson_sessions;lesson_participants |
| Primary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |
| Primary | D09 — Assessment | Teacher-confirmed marks and rubric | Scanned paper; OCR suggestion; moderation | assessments;assessment_items;assessment_results |
| Primary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |
| Primary | D19 — Admissions | Admissions CRM and confirmed enrollment | Inquiry forms; campaigns; parent interviews | admissions |
| Primary | D21 — Finance | General ledger and payroll allocations | Fees, procurement, bank reconciliation | finance_entries |
| Secondary | D20 — Capacity | Approved class/room capacity and enrollment | Timetable; facilities inspection | sections;enrollments |
| Secondary | D22 — HR | HR master and verified employment events | Attendance; training; exit interview | hr_records;staff_assignments |
| Secondary | D24 — Feedback | Direct survey response or query rating | Interview; support ticket; complaint | feedback |

**Processing and release:** Collect records → Apply KPI rules → Validate aggregation → Display → Assign action

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Compare branch KPIs, set targets |
| A2 — Principals / administrators | Review campus exceptions |
| A3 — Section heads / coordinators | Review academic KPIs |
| A8 — Accounts / HR | Validate finance KPIs |

**SQL input tables:** student_attendance;lesson_plans;lesson_sessions;lesson_participants;homework;homework_records;assessments;assessment_items;assessment_results;parent_queries;query_replies;notifications;actions;admissions;finance_entries  
**Supporting tables:** sections;enrollments;hr_records;staff_assignments;feedback  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Principals / administrators | School owners / head office | KPI evidence and exceptions | Source-linked KPI |

### F22 — Teacher quality and increment suggestion
**Owner:** HR / Principal  
**Status:** Demo; high risk  
**Output:** Evidence summary for human review  
**KPI:** Review agreement; appeal rate

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D07 — Lesson | Teacher-authored approved lesson plan and delivery log | Curriculum; observation; peer review | lesson_plans;lesson_sessions;lesson_participants |
| Primary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |
| Primary | D22 — HR | HR master and verified employment events | Attendance; training; exit interview | hr_records;staff_assignments |
| Secondary | D09 — Assessment | Teacher-confirmed marks and rubric | Scanned paper; OCR suggestion; moderation | assessments;assessment_items;assessment_results |
| Secondary | D10 — Observation | Teacher recorded classroom observation | Student work; parent observations; specialist notes | observations |
| Secondary | D24 — Feedback | Direct survey response or query rating | Interview; support ticket; complaint | feedback |

**Processing and release:** Collect evidence → Review context → Human evaluation → Feedback and appeal → Record decision

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Review aggregate development trends |
| A2 — Principals / administrators | Conduct human review |
| A3 — Section heads / coordinators | Validate academic evidence and coach |
| A4 — Teachers | Review own evidence, correct or appeal |
| A8 — Accounts / HR | Record approved HR decision; no automated pay decision |

**SQL input tables:** lesson_plans;lesson_sessions;lesson_participants;homework;homework_records;hr_records;staff_assignments  
**Supporting tables:** assessments;assessment_items;assessment_results;observations;feedback  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Teachers | Section heads / coordinators | Teaching records and context | Human-reviewed evidence |

### F23 — Admissions and seats
**Owner:** Admissions lead  
**Status:** Demo  
**Output:** Funnel and capacity planning  
**KPI:** Conversion; seat utilization

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D19 — Admissions | Admissions CRM and confirmed enrollment | Inquiry forms; campaigns; parent interviews | admissions |
| Primary | D20 — Capacity | Approved class/room capacity and enrollment | Timetable; facilities inspection | sections;enrollments |
| Secondary | D27 — Market | Verified market research / official school registry | Competitor public pricing; interviews | market_metrics |
| Secondary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |

**Processing and release:** Inquiry → Application and consent → Capacity check → Decision → Enrollment

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Review conversion and capacity |
| A2 — Principals / administrators | Review application and allocate seat |
| A6 — Parents / guardians | Apply, provide documents and track status |
| A8 — Accounts / HR | Create approved fee account |

**SQL input tables:** admissions;sections;enrollments  
**Supporting tables:** market_metrics;parent_queries;query_replies;notifications;actions  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Parents / guardians | Principals / administrators | Application and consent | Verified application |
| Principals / administrators | Students | Enrollment / class allocation | Enrollment record |

### F24 — Fees and follow-up
**Owner:** Accounts  
**Status:** Demo; ERPNext pending  
**Output:** Balances and reminders  
**KPI:** Collection rate; overdue balance

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D18 — Fees | Finance ledger / reconciled payment record | Bank/payment gateway; invoice; parent query | fee_invoices;fee_payments |
| Secondary | D21 — Finance | General ledger and payroll allocations | Fees, procurement, bank reconciliation | finance_entries |
| Secondary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |

**Processing and release:** Issue invoice → Receive payment → Verify settlement → Reconcile → Publish receipt

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Review aggregate collections |
| A2 — Principals / administrators | Review escalated fee query |
| A6 — Parents / guardians | View invoice, balance and receipt; pay if integrated or dispute |
| A8 — Accounts / HR | Reconcile and correct ledger |
| A11 — Technology / payment providers | Process settlement and report failure |

**SQL input tables:** fee_invoices;fee_payments  
**Supporting tables:** finance_entries;parent_queries;query_replies;notifications;actions  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Parents / guardians | Accounts / HR | Invoice / receipt | Ledger reconciliation |
| Accounts / HR | Technology / payment providers | Settlement reference | Settlement statement |

### F25 — Activities and certificates
**Owner:** Activities lead  
**Status:** Demo  
**Output:** Participation record  
**KPI:** Participation rate

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D23 — Activities | Approved participation/certificate record | Teacher nomination; event attendance | activities;activity_participants |
| Secondary | D01 — Identity | School registrar / verified enrollment record | Parent submission; identity verification provider | people;memberships;sections;enrollments;guardian_links |
| Secondary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |

**Processing and release:** Publish activity → Participate → Confirm record → Issue certificate → Notify

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A2 — Principals / administrators | Approve event policy |
| A3 — Section heads / coordinators | Coordinate section events |
| A4 — Teachers | Record participation |
| A5 — Students | View own activities and certificate |
| A6 — Parents / guardians | View child's participation and ask school |

**SQL input tables:** activities;activity_participants  
**Supporting tables:** people;memberships;sections;enrollments;guardian_links;parent_queries;query_replies;notifications;actions  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F26 — Ask EduPulse and automated reports
**Owner:** Head office  
**Status:** Demo; production unverified  
**Output:** Permission-aware answers with provenance  
**KPI:** Answer accuracy; access violations

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D02 — Attendance | Teacher roll call / authorized attendance device | Parent absence note; timetable; access logs | student_attendance |
| Primary | D04 — Timetable | Approved school timetable | Teacher availability; room capacity; calendar | periods;staff_assignments |
| Primary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |
| Primary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |
| Primary | D21 — Finance | General ledger and payroll allocations | Fees, procurement, bank reconciliation | finance_entries |
| Secondary | D28 — Risk/consent | Consent ledger and access audit logs | Policy register; incident report | consents;privacy_requests;events |

**Processing and release:** Receive question → Check permission → Retrieve evidence → Answer with provenance → Review

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Ask network question and inspect source |
| A2 — Principals / administrators | Ask campus question and assign follow-up |
| A3 — Section heads / coordinators | Ask academic question and verify evidence |
| A4 — Teachers | Ask about own work and correct source |

**SQL input tables:** student_attendance;periods;staff_assignments;homework;homework_records;parent_queries;query_replies;notifications;actions;finance_entries  
**Supporting tables:** consents;privacy_requests;events  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F27 — Audit and notifications
**Owner:** Data steward  
**Status:** Demo; production pending  
**Output:** Traceable action and access trail  
**KPI:** Audit coverage; unauthorized events

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D28 — Risk/consent | Consent ledger and access audit logs | Policy register; incident report | consents;privacy_requests;events |
| Primary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |
| Secondary | D25 — Digital usage | First-party application event telemetry | Support tickets; usability sessions | usage_events |

**Processing and release:** Record event → Resolve authorized recipient → Queue notification → Log delivery → Close related action

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Review audit summary |
| A2 — Principals / administrators | Investigate overdue notification |
| A3 — Section heads / coordinators | Follow up section alert |
| A4 — Teachers | Acknowledge own alert |
| A5 — Students | Read own alert |
| A6 — Parents / guardians | Read child's permitted alert and contact school |
| A7 — Inclusion / counsellors | Resolve authorized support alert |
| A8 — Accounts / HR | Resolve finance or HR alert |
| A11 — Technology / payment providers | Return delivery receipt |
| A12 — EduPulse operator | Investigate technical delivery failure |

**SQL input tables:** consents;privacy_requests;events;parent_queries;query_replies;notifications;actions  
**Supporting tables:** usage_events  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F28 — Predictive intelligence
**Owner:** Data science / school lead  
**Status:** Proposed  
**Output:** Calibrated risk signals; human review  
**KPI:** Precision, recall, calibration, subgroup errors

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D02 — Attendance | Teacher roll call / authorized attendance device | Parent absence note; timetable; access logs | student_attendance |
| Primary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |
| Primary | D09 — Assessment | Teacher-confirmed marks and rubric | Scanned paper; OCR suggestion; moderation | assessments;assessment_items;assessment_results |
| Primary | D10 — Observation | Teacher recorded classroom observation | Student work; parent observations; specialist notes | observations |
| Primary | D18 — Fees | Finance ledger / reconciled payment record | Bank/payment gateway; invoice; parent query | fee_invoices;fee_payments |
| Primary | D19 — Admissions | Admissions CRM and confirmed enrollment | Inquiry forms; campaigns; parent interviews | admissions |
| Primary | D22 — HR | HR master and verified employment events | Attendance; training; exit interview | hr_records;staff_assignments |
| Secondary | D24 — Feedback | Direct survey response or query rating | Interview; support ticket; complaint | feedback |
| Secondary | D25 — Digital usage | First-party application event telemetry | Support tickets; usability sessions | usage_events |
| Secondary | D11 — Intervention | Approved individual learning plan and review | Assessment; observation; attendance; family input | interventions;intervention_evidence;intervention_reviews |

**Processing and release:** Collect historical evidence → Validate model → Generate signal → Human review → Approve support → Measure outcome

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Monitor aggregate trends and fairness |
| A2 — Principals / administrators | Approve appropriate follow-up |
| A3 — Section heads / coordinators | Validate academic evidence |
| A4 — Teachers | Review and override recommendation |
| A5 — Students | View approved supportive next step, not raw risk score |
| A6 — Parents / guardians | Discuss approved child support with teacher |
| A7 — Inclusion / counsellors | Review authorized referral |
| A8 — Accounts / HR | Manually review restricted financial or HR evidence |

**SQL input tables:** student_attendance;homework;homework_records;assessments;assessment_items;assessment_results;observations;fee_invoices;fee_payments;admissions;hr_records;staff_assignments  
**Supporting tables:** feedback;usage_events;interventions;intervention_evidence;intervention_reviews  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F29 — Institutional digital twin
**Owner:** Head office / Finance  
**Status:** Proposed  
**Output:** Capacity, staffing and margin scenarios  
**KPI:** Forecast error; scenario accuracy

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D04 — Timetable | Approved school timetable | Teacher availability; room capacity; calendar | periods;staff_assignments |
| Primary | D19 — Admissions | Admissions CRM and confirmed enrollment | Inquiry forms; campaigns; parent interviews | admissions |
| Primary | D20 — Capacity | Approved class/room capacity and enrollment | Timetable; facilities inspection | sections;enrollments |
| Primary | D21 — Finance | General ledger and payroll allocations | Fees, procurement, bank reconciliation | finance_entries |
| Primary | D22 — HR | HR master and verified employment events | Attendance; training; exit interview | hr_records;staff_assignments |
| Secondary | D02 — Attendance | Teacher roll call / authorized attendance device | Parent absence note; timetable; access logs | student_attendance |
| Secondary | D07 — Lesson | Teacher-authored approved lesson plan and delivery log | Curriculum; observation; peer review | lesson_plans;lesson_sessions;lesson_participants |
| Secondary | D16 — Inventory | Stock transaction ledger / physical count | Teacher request; supplier invoice | inventory_items;stock_movements;supply_requests |
| Secondary | D17 — Procurement | Approved purchase order and receipt | Supplier quote; stock request; invoice | purchase_orders |

**Processing and release:** Reconcile inputs → Set assumptions → Calculate scenarios → Review → Compare actuals

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Compare scenarios and authorize plan |
| A2 — Principals / administrators | Adjust campus assumptions |
| A8 — Accounts / HR | Validate cost allocations and sensitivity |

**SQL input tables:** periods;staff_assignments;admissions;sections;enrollments;finance_entries;hr_records  
**Supporting tables:** student_attendance;lesson_plans;lesson_sessions;lesson_participants;inventory_items;stock_movements;supply_requests;purchase_orders  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F30 — Personalized learning profile
**Owner:** Academic lead  
**Status:** Proposed  
**Output:** Longitudinal mastery and next steps  
**KPI:** Mastery gain; teacher override

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D09 — Assessment | Teacher-confirmed marks and rubric | Scanned paper; OCR suggestion; moderation | assessments;assessment_items;assessment_results |
| Primary | D10 — Observation | Teacher recorded classroom observation | Student work; parent observations; specialist notes | observations |
| Primary | D11 — Intervention | Approved individual learning plan and review | Assessment; observation; attendance; family input | interventions;intervention_evidence;intervention_reviews |
| Secondary | D06 — Curriculum | School-approved scheme of work | Official curriculum standards; publisher material | objectives |
| Secondary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |
| Secondary | D02 — Attendance | Teacher roll call / authorized attendance device | Parent absence note; timetable; access logs | student_attendance |
| Secondary | D13 — Inclusion | Authorized specialist support plan | Teacher evidence; guardian consent; external assessment | inclusion_plans |

**Processing and release:** Confirm evidence → Calculate mastery → Teacher review → Assign next step → Update profile

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A3 — Section heads / coordinators | Review cohort mastery gaps |
| A4 — Teachers | Review evidence and adjust goals |
| A5 — Students | View own goals and practice |
| A6 — Parents / guardians | View approved progress and support at home |
| A7 — Inclusion / counsellors | Recommend authorized accommodation |

**SQL input tables:** assessments;assessment_items;assessment_results;observations;interventions;intervention_evidence;intervention_reviews  
**Supporting tables:** objectives;homework;homework_records;student_attendance;inclusion_plans  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F31 — Commercial intelligence
**Owner:** Owner / Finance  
**Status:** Proposed  
**Output:** Admissions, retention, margin and acquisition  
**KPI:** Retention; contribution margin; CAC payback

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D19 — Admissions | Admissions CRM and confirmed enrollment | Inquiry forms; campaigns; parent interviews | admissions |
| Primary | D18 — Fees | Finance ledger / reconciled payment record | Bank/payment gateway; invoice; parent query | fee_invoices;fee_payments |
| Primary | D21 — Finance | General ledger and payroll allocations | Fees, procurement, bank reconciliation | finance_entries |
| Primary | D29 — Product economics | Contract, billing and service cost ledger | CRM funnel; usage; support effort | product_metrics |
| Secondary | D20 — Capacity | Approved class/room capacity and enrollment | Timetable; facilities inspection | sections;enrollments |
| Secondary | D24 — Feedback | Direct survey response or query rating | Interview; support ticket; complaint | feedback |
| Secondary | D25 — Digital usage | First-party application event telemetry | Support tickets; usability sessions | usage_events |
| Secondary | D27 — Market | Verified market research / official school registry | Competitor public pricing; interviews | market_metrics |

**Processing and release:** Reconcile admissions and finance → Calculate cohort metrics → Review → Act → Measure

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Set commercial targets and allocate budget |
| A2 — Principals / administrators | Review campus retention and capacity |
| A8 — Accounts / HR | Validate cost and revenue |

**SQL input tables:** admissions;fee_invoices;fee_payments;finance_entries;product_metrics  
**Supporting tables:** sections;enrollments;feedback;usage_events;market_metrics  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| Accounts / HR | School owners / head office | Ledger and capacity information | Reconciled ledger |

### F32 — External benchmarking
**Owner:** Data steward  
**Status:** Proposed  
**Output:** Comparable anonymized cohort indicators  
**KPI:** Comparable coverage; sample adequacy

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D26 — External benchmark | Authorized anonymized peer dataset / official statistics | Published research; accreditation reports | benchmarks |
| Secondary | D09 — Assessment | Teacher-confirmed marks and rubric | Scanned paper; OCR suggestion; moderation | assessments;assessment_items;assessment_results |
| Secondary | D21 — Finance | General ledger and payroll allocations | Fees, procurement, bank reconciliation | finance_entries |
| Secondary | D24 — Feedback | Direct survey response or query rating | Interview; support ticket; complaint | feedback |
| Secondary | D27 — Market | Verified market research / official school registry | Competitor public pricing; interviews | market_metrics |

**Processing and release:** Opt-in comparable records → Aggregate and suppress small groups → Validate → Publish → Review

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Compare anonymized benchmarks |
| A2 — Principals / administrators | Review campus comparison |
| A10 — Regulators / exam boards | Provide standards or receive authorized aggregate report |
| A12 — EduPulse operator | Validate definitions and suppression |

**SQL input tables:** benchmarks  
**Supporting tables:** assessments;assessment_items;assessment_results;finance_entries;feedback;market_metrics  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| EduPulse operator | School owners / head office | Aggregated peer metrics | Aggregate methodology |

### F33 — Data governance
**Owner:** Data protection lead  
**Status:** Proposed expansion  
**Output:** Consent, retention, access and lineage  
**KPI:** Access violations; deletion SLA

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D28 — Risk/consent | Consent ledger and access audit logs | Policy register; incident report | consents;privacy_requests;events |
| Primary | D01 — Identity | School registrar / verified enrollment record | Parent submission; identity verification provider | people;memberships;sections;enrollments;guardian_links |
| Secondary | D25 — Digital usage | First-party application event telemetry | Support tickets; usability sessions | usage_events |
| Secondary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |

**Processing and release:** Verify purpose and identity → Authorize access → Audit → Review correction or retention request

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Approve governance policy |
| A2 — Principals / administrators | Review campus access exception |
| A3 — Section heads / coordinators | Request scoped academic access |
| A4 — Teachers | Request correction |
| A5 — Students | Seek age-appropriate correction |
| A6 — Parents / guardians | Manage applicable consent and request correction |
| A7 — Inclusion / counsellors | Restrict sensitive support data |
| A8 — Accounts / HR | Apply retention rules |
| A10 — Regulators / exam boards | Review authorized compliance evidence |
| A11 — Technology / payment providers | Honor processing scope |
| A12 — EduPulse operator | Enforce and audit access |

**SQL input tables:** consents;privacy_requests;events;people;memberships;sections;enrollments;guardian_links  
**Supporting tables:** usage_events;parent_queries;query_replies;notifications;actions  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F34 — Frictionless adoption
**Owner:** Product / implementation  
**Status:** Proposed expansion  
**Output:** Import, single entry, workflow simplification  
**KPI:** Minutes saved; active usage

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D25 — Digital usage | First-party application event telemetry | Support tickets; usability sessions | usage_events |
| Secondary | D24 — Feedback | Direct survey response or query rating | Interview; support ticket; complaint | feedback |
| Secondary | D07 — Lesson | Teacher-authored approved lesson plan and delivery log | Curriculum; observation; peer review | lesson_plans;lesson_sessions;lesson_participants |
| Secondary | D08 — Homework | Teacher assignment and submission/check records | Student upload; parent note; timetable | homework;homework_records |
| Secondary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |

**Processing and release:** Configure school → Validate import → Provision roles → Train → Monitor and improve

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Approve rollout |
| A2 — Principals / administrators | Coordinate onboarding |
| A3 — Section heads / coordinators | Coach staff |
| A4 — Teachers | Complete training and report friction |
| A5 — Students | Access own account and request help |
| A6 — Parents / guardians | Verify guardian link and request help |
| A8 — Accounts / HR | Validate imports |
| A12 — EduPulse operator | Resolve implementation issues |

**SQL input tables:** usage_events  
**Supporting tables:** feedback;lesson_plans;lesson_sessions;lesson_participants;homework;homework_records;parent_queries;query_replies;notifications;actions  
**Implementation:** relational mapping; API and state-machine implementation pending

No dedicated handoff in the existing V2 handoff register for this feature. Role interaction contracts above remain proposed.

### F35 — Production platform and integration
**Owner:** Engineering  
**Status:** Not built per overview  
**Output:** Real auth, database, backup, imports, ERPNext and WhatsApp  
**KPI:** Restore test; sync errors; uptime

**Data lineage**
| Kind | Domain | Authoritative source | Supporting evidence | SQL tables |
| --- | --- | --- | --- | --- |
| Primary | D01 — Identity | School registrar / verified enrollment record | Parent submission; identity verification provider | people;memberships;sections;enrollments;guardian_links |
| Primary | D28 — Risk/consent | Consent ledger and access audit logs | Policy register; incident report | consents;privacy_requests;events |
| Secondary | D04 — Timetable | Approved school timetable | Teacher availability; room capacity; calendar | periods;staff_assignments |
| Secondary | D18 — Fees | Finance ledger / reconciled payment record | Bank/payment gateway; invoice; parent query | fee_invoices;fee_payments |
| Secondary | D21 — Finance | General ledger and payroll allocations | Fees, procurement, bank reconciliation | finance_entries |
| Secondary | D22 — HR | HR master and verified employment events | Attendance; training; exit interview | hr_records;staff_assignments |
| Secondary | D14 — Communications | Message/query system event log | WhatsApp delivery webhook; parent feedback | parent_queries;query_replies;notifications;actions |

**Processing and release:** Authorize exchange → Validate tenant and schema → Persist or reject → Reconcile → Retry safely

**Role-specific display and permitted actions**
| Stakeholder | Interaction contract |
| --- | --- |
| A1 — School owners / head office | Review service status |
| A2 — Principals / administrators | Report campus incident |
| A3 — Section heads / coordinators | Flag academic sync issue |
| A4 — Teachers | Report failed operation |
| A5 — Students | Request account help |
| A6 — Parents / guardians | Report failed notification or payment |
| A8 — Accounts / HR | Reconcile ERP exceptions |
| A11 — Technology / payment providers | Return API status |
| A12 — EduPulse operator | Monitor and retry idempotently |

**SQL input tables:** people;memberships;sections;enrollments;guardian_links;consents;privacy_requests;events  
**Supporting tables:** periods;staff_assignments;fee_invoices;fee_payments;finance_entries;hr_records;parent_queries;query_replies;notifications;actions  
**Implementation:** relational mapping; API and state-machine implementation pending

| Initiator | Recipient | Exchange | Proof |
| --- | --- | --- | --- |
| School owners / head office | EduPulse operator | Contract and configuration | Contract and acceptance |
| EduPulse operator | Technology / payment providers | API requests and receipts | Integration logs |

## 6. Stakeholder handoff register
### H01 — Admissions application
**From:** Parents / guardians → **To:** Principals / administrators  
**Feature:** F23

| Dimension | Specification |
| --- | --- |
| Exchange | Application and consent |
| Custody | School registrar |
| Payment | Family → school tuition if enrolled |
| Basis | Admissions rules; published fees |
| Risk | Incorrect identity or placement |
| Proof | Verified application |

### H02 — Enrollment and class placement
**From:** Principals / administrators → **To:** Students  
**Feature:** F23

| Dimension | Specification |
| --- | --- |
| Exchange | Enrollment / class allocation |
| Custody | Registrar |
| Payment | No separate charge |
| Basis | Capacity and admission policy |
| Risk | Incorrect placement |
| Proof | Enrollment record |

### H03 — Curriculum and lesson approval
**From:** Section heads / coordinators → **To:** Teachers  
**Feature:** F09

| Dimension | Specification |
| --- | --- |
| Exchange | Objectives and approved plan |
| Custody | Academic coordinator |
| Payment | School → teacher payroll |
| Basis | Employment contract |
| Risk | Unapproved teaching plan |
| Proof | Approval and reflection |

### H04 — Instruction and homework
**From:** Teachers → **To:** Students  
**Feature:** F06

| Dimension | Specification |
| --- | --- |
| Exchange | Learning task and submission |
| Custody | Teacher / student |
| Payment | Bundled tuition |
| Basis | Curriculum and due date |
| Risk | Missed work; inaccessible task |
| Proof | Homework record |

### H05 — Assessment evidence
**From:** Students → **To:** Teachers  
**Feature:** F07

| Dimension | Specification |
| --- | --- |
| Exchange | Responses and marks |
| Custody | Teacher verifies |
| Payment | No separate charge |
| Basis | Assessment rubric |
| Risk | Incorrect mark |
| Proof | Confirmed result |

### H06 — Progress and attendance update
**From:** Teachers → **To:** Parents / guardians  
**Feature:** F04

| Dimension | Specification |
| --- | --- |
| Exchange | Attendance and learning evidence |
| Custody | Teacher records; school authorizes |
| Payment | Bundled tuition |
| Basis | School communication policy |
| Risk | Privacy breach or wrong recipient |
| Proof | Delivery log |

### H07 — Learning query
**From:** Parents / guardians → **To:** Teachers  
**Feature:** F15

| Dimension | Specification |
| --- | --- |
| Exchange | Query and response |
| Custody | Assigned teacher |
| Payment | No separate charge |
| Basis | Configured response SLA |
| Risk | Unanswered query |
| Proof | Query tracker |

### H08 — Overdue issue escalation
**From:** Teachers → **To:** Principals / administrators  
**Feature:** F01

| Dimension | Specification |
| --- | --- |
| Exchange | Open action / evidence |
| Custody | Principal |
| Payment | School payroll |
| Basis | Escalation threshold |
| Risk | Unresolved issue |
| Proof | Action closure |

### H09 — Support referral
**From:** Teachers → **To:** Inclusion / counsellors  
**Feature:** F13

| Dimension | Specification |
| --- | --- |
| Exchange | Restricted evidence and support plan |
| Custody | Inclusion lead |
| Payment | School or authorized service payer |
| Basis | Approved support policy |
| Risk | Stigma or inappropriate referral |
| Proof | Approved plan |

### H10 — Intervention guidance
**From:** Inclusion / counsellors → **To:** Teachers  
**Feature:** F13

| Dimension | Specification |
| --- | --- |
| Exchange | Targets and reviewed outcomes |
| Custody | Inclusion lead / teacher |
| Payment | No separate charge unless agreed |
| Basis | Review schedule |
| Risk | Unmeasured intervention |
| Proof | Review evidence |

### H11 — Fee payment
**From:** Parents / guardians → **To:** Accounts / HR  
**Feature:** F24

| Dimension | Specification |
| --- | --- |
| Exchange | Invoice / receipt |
| Custody | Accounts |
| Payment | Family → school |
| Basis | Fee schedule |
| Risk | Unmatched payment |
| Proof | Ledger reconciliation |

### H12 — Payment settlement
**From:** Accounts / HR → **To:** Technology / payment providers  
**Feature:** F24

| Dimension | Specification |
| --- | --- |
| Exchange | Settlement reference |
| Custody | Payment provider / accounts |
| Payment | School → provider fee |
| Basis | Provider contract |
| Risk | Failed or duplicate settlement |
| Proof | Settlement statement |

### H13 — Supply request
**From:** Teachers → **To:** Section heads / coordinators  
**Feature:** F19

| Dimension | Specification |
| --- | --- |
| Exchange | Item and quantity |
| Custody | Coordinator |
| Payment | No separate charge |
| Basis | Stock availability |
| Risk | Stockout |
| Proof | Issue record |

### H14 — Purchase approval
**From:** Section heads / coordinators → **To:** Principals / administrators  
**Feature:** F20

| Dimension | Specification |
| --- | --- |
| Exchange | Purchase request |
| Custody | Principal |
| Payment | School budget |
| Basis | Approval limit |
| Risk | Unauthorized spend |
| Proof | Approved order |

### H15 — Procurement fulfillment
**From:** Principals / administrators → **To:** Suppliers / publishers  
**Feature:** F20

| Dimension | Specification |
| --- | --- |
| Exchange | Purchase order / goods |
| Custody | School receiving / supplier |
| Payment | School → vendor |
| Basis | Quote / contract |
| Risk | Late or defective goods |
| Proof | Receipt and invoice |

### H16 — Management reporting
**From:** Principals / administrators → **To:** School owners / head office  
**Feature:** F21

| Dimension | Specification |
| --- | --- |
| Exchange | KPI evidence and exceptions |
| Custody | Head office |
| Payment | No separate charge |
| Basis | Defined KPI formula |
| Risk | Misleading comparison |
| Proof | Source-linked KPI |

### H17 — Financial reporting
**From:** Accounts / HR → **To:** School owners / head office  
**Feature:** F31

| Dimension | Specification |
| --- | --- |
| Exchange | Ledger and capacity information |
| Custody | Finance |
| Payment | No separate charge |
| Basis | Accounting policy |
| Risk | Incorrect margin |
| Proof | Reconciled ledger |

### H18 — Standards and reporting
**From:** Regulators / exam boards → **To:** School owners / head office  
**Feature:** F08

| Dimension | Specification |
| --- | --- |
| Exchange | Curriculum / reporting requirements |
| Custody | School leadership |
| Payment | School → authority if applicable |
| Basis | Applicable rules |
| Risk | Noncompliance |
| Proof | Official requirements |

### H19 — Platform procurement
**From:** School owners / head office → **To:** EduPulse operator  
**Feature:** F35

| Dimension | Specification |
| --- | --- |
| Exchange | Contract and configuration |
| Custody | EduPulse / school |
| Payment | School → EduPulse |
| Basis | Negotiated subscription |
| Risk | Failed implementation |
| Proof | Contract and acceptance |

### H20 — Integration delivery
**From:** EduPulse operator → **To:** Technology / payment providers  
**Feature:** F35

| Dimension | Specification |
| --- | --- |
| Exchange | API requests and receipts |
| Custody | Authorized provider |
| Payment | EduPulse or school → provider |
| Basis | Service agreement |
| Risk | Data leakage / outage |
| Proof | Integration logs |

### H21 — Teacher development review
**From:** Teachers → **To:** Section heads / coordinators  
**Feature:** F22

| Dimension | Specification |
| --- | --- |
| Exchange | Teaching records and context |
| Custody | Section head / HR |
| Payment | School payroll |
| Basis | Fair review policy |
| Risk | Biased rating |
| Proof | Human-reviewed evidence |

### H22 — Progress discussion
**From:** Students → **To:** Parents / guardians  
**Feature:** F12

| Dimension | Specification |
| --- | --- |
| Exchange | Child learning record |
| Custody | School-authorized family access |
| Payment | No separate charge |
| Basis | Guardian access policy |
| Risk | Exposure of other pupils |
| Proof | Access audit |

### H23 — Benchmark report
**From:** EduPulse operator → **To:** School owners / head office  
**Feature:** F32

| Dimension | Specification |
| --- | --- |
| Exchange | Aggregated peer metrics |
| Custody | EduPulse data steward |
| Payment | Potential module fee |
| Basis | Opt-in, suppression thresholds |
| Risk | Re-identification |
| Proof | Aggregate methodology |

## 7. Data source atlas and SQL lineage
### D01 — Identity
| Dimension | Specification |
| --- | --- |
| Primary source | School registrar / verified enrollment record |
| Secondary source | Parent submission; identity verification provider |
| Grain | Person / enrollment |
| Data fields | student_id, guardian_id, campus, grade, section, enrollment status, relationship, consent |
| Governance | Restrict identity documents; separate guardian permissions |
| SQL tables | people;memberships;sections;enrollments;guardian_links |
| Primary for | F17, F33, F35 |
| Secondary for | F04, F15, F16, F25 |

### D02 — Attendance
| Dimension | Specification |
| --- | --- |
| Primary source | Teacher roll call / authorized attendance device |
| Secondary source | Parent absence note; timetable; access logs |
| Grain | Student-period/day |
| Data fields | status, timestamp, reason, recorder, correction |
| Governance | Human correction; no covert tracking |
| SQL tables | student_attendance |
| Primary for | F04, F05, F17, F21, F26, F28 |
| Secondary for | F01, F06, F13, F29, F30 |

### D03 — Staff attendance
| Dimension | Specification |
| --- | --- |
| Primary source | HR attendance and approved leave |
| Secondary source | Timetable; substitute records |
| Grain | Staff-day |
| Data fields | presence, leave type, start/end, approval |
| Governance | HR-only sensitive reasons |
| SQL tables | staff_attendance;leave_requests |
| Primary for | F02 |
| Secondary for | F01, F03 |

### D04 — Timetable
| Dimension | Specification |
| --- | --- |
| Primary source | Approved school timetable |
| Secondary source | Teacher availability; room capacity; calendar |
| Grain | Class-period |
| Data fields | subject, teacher, room, period, version |
| Governance | Versioned changes |
| SQL tables | periods;staff_assignments |
| Primary for | F01, F03, F18, F26, F29 |
| Secondary for | F02, F04, F05, F06, F08, F35 |

### D05 — Cover
| Dimension | Specification |
| --- | --- |
| Primary source | Principal-approved cover assignment |
| Secondary source | Staff attendance; timetable; teacher workload |
| Grain | Uncovered period |
| Data fields | gap, substitute, assigned time, completion |
| Governance | Principal override |
| SQL tables | cover_assignments |
| Primary for | F01, F03 |
| Secondary for |  |

### D06 — Curriculum
| Dimension | Specification |
| --- | --- |
| Primary source | School-approved scheme of work |
| Secondary source | Official curriculum standards; publisher material |
| Grain | Grade-subject-objective |
| Data fields | objective ID, expected week, prerequisite, standard, version |
| Governance | Licensed content; local approval |
| SQL tables | objectives |
| Primary for | F08 |
| Secondary for | F05, F07, F09, F10, F11, F18, F30 |

### D07 — Lesson
| Dimension | Specification |
| --- | --- |
| Primary source | Teacher-authored approved lesson plan and delivery log |
| Secondary source | Curriculum; observation; peer review |
| Grain | Lesson-objective |
| Data fields | plan, activity, resources, approval, delivery, reflection |
| Governance | Separate plan from actual delivery |
| SQL tables | lesson_plans;lesson_sessions;lesson_participants |
| Primary for | F05, F08, F09, F10, F11, F21, F22 |
| Secondary for | F19, F29, F34 |

### D08 — Homework
| Dimension | Specification |
| --- | --- |
| Primary source | Teacher assignment and submission/check records |
| Secondary source | Student upload; parent note; timetable |
| Grain | Assignment-student |
| Data fields | due, submitted, checked, feedback, score |
| Governance | Accommodations and correction |
| SQL tables | homework;homework_records |
| Primary for | F01, F05, F06, F17, F18, F21, F22, F26, F28 |
| Secondary for | F12, F13, F30, F34 |

### D09 — Assessment
| Dimension | Specification |
| --- | --- |
| Primary source | Teacher-confirmed marks and rubric |
| Secondary source | Scanned paper; OCR suggestion; moderation |
| Grain | Student-item |
| Data fields | item, score, max, rubric, objective, attempt, date |
| Governance | Human confirmation; restricted papers |
| SQL tables | assessments;assessment_items;assessment_results |
| Primary for | F07, F13, F17, F18, F21, F28, F30 |
| Secondary for | F08, F10, F12, F22, F32 |

### D10 — Observation
| Dimension | Specification |
| --- | --- |
| Primary source | Teacher recorded classroom observation |
| Secondary source | Student work; parent observations; specialist notes |
| Grain | Student-objective-event |
| Data fields | stage, evidence, confidence, context, recorder |
| Governance | No clinical diagnosis; evidence required |
| SQL tables | observations |
| Primary for | F10, F11, F12, F13, F28, F30 |
| Secondary for | F05, F07, F09, F14, F17, F22 |

### D11 — Intervention
| Dimension | Specification |
| --- | --- |
| Primary source | Approved individual learning plan and review |
| Secondary source | Assessment; observation; attendance; family input |
| Grain | Student-plan-review |
| Data fields | baseline, target, action, owner, due, result, status |
| Governance | Restricted sensitive plans |
| SQL tables | interventions;intervention_evidence;intervention_reviews |
| Primary for | F13, F30 |
| Secondary for | F01, F10, F14, F18, F28 |

### D12 — Behaviour
| Dimension | Specification |
| --- | --- |
| Primary source | Authorized incident report |
| Secondary source | Student/parent account; witness notes |
| Grain | Incident |
| Data fields | type, context, response, severity, follow-up |
| Governance | No automated punishment; appeal |
| SQL tables | behaviour_records |
| Primary for | F14 |
| Secondary for |  |

### D13 — Inclusion
| Dimension | Specification |
| --- | --- |
| Primary source | Authorized specialist support plan |
| Secondary source | Teacher evidence; guardian consent; external assessment |
| Grain | Student-support-plan |
| Data fields | accommodation, goal, review, consent, access scope |
| Governance | Highly restricted; no diagnosis by model |
| SQL tables | inclusion_plans |
| Primary for | F14 |
| Secondary for | F13, F30 |

### D14 — Communications
| Dimension | Specification |
| --- | --- |
| Primary source | Message/query system event log |
| Secondary source | WhatsApp delivery webhook; parent feedback |
| Grain | Message/query-event |
| Data fields | sender, recipient, channel, delivered, response, escalation, rating |
| Governance | Delivery not proof of reading; retention limits |
| SQL tables | parent_queries;query_replies;notifications;actions |
| Primary for | F01, F15, F21, F26, F27 |
| Secondary for | F06, F14, F16, F17, F23, F24, F25, F33, F34, F35 |

### D15 — Meetings
| Dimension | Specification |
| --- | --- |
| Primary source | Confirmed meeting/visit record |
| Secondary source | Calendar; messages |
| Grain | Meeting |
| Data fields | participants, time, purpose, outcome, next action |
| Governance | Private notes access |
| SQL tables | meetings |
| Primary for | F16 |
| Secondary for | F15, F17 |

### D16 — Inventory
| Dimension | Specification |
| --- | --- |
| Primary source | Stock transaction ledger / physical count |
| Secondary source | Teacher request; supplier invoice |
| Grain | Item-location-event |
| Data fields | SKU, quantity, reorder, unit cost, issue, count |
| Governance | Reconcile stock |
| SQL tables | inventory_items;stock_movements;supply_requests |
| Primary for | F19 |
| Secondary for | F11, F20, F29 |

### D17 — Procurement
| Dimension | Specification |
| --- | --- |
| Primary source | Approved purchase order and receipt |
| Secondary source | Supplier quote; stock request; invoice |
| Grain | Order-line |
| Data fields | vendor, quantity, cost, approval, delivery, receipt |
| Governance | Segregation of duties |
| SQL tables | purchase_orders |
| Primary for | F20 |
| Secondary for | F01, F19, F29 |

### D18 — Fees
| Dimension | Specification |
| --- | --- |
| Primary source | Finance ledger / reconciled payment record |
| Secondary source | Bank/payment gateway; invoice; parent query |
| Grain | Invoice-payment |
| Data fields | amount, due, paid, balance, waiver, reconciliation |
| Governance | No child exclusion by automated risk |
| SQL tables | fee_invoices;fee_payments |
| Primary for | F17, F24, F28, F31 |
| Secondary for | F35 |

### D19 — Admissions
| Dimension | Specification |
| --- | --- |
| Primary source | Admissions CRM and confirmed enrollment |
| Secondary source | Inquiry forms; campaigns; parent interviews |
| Grain | Lead-stage-event |
| Data fields | source, stage, capacity, conversion, reason, acquisition cost |
| Governance | Consent; no discriminatory profiling |
| SQL tables | admissions |
| Primary for | F21, F23, F28, F29, F31 |
| Secondary for |  |

### D20 — Capacity
| Dimension | Specification |
| --- | --- |
| Primary source | Approved class/room capacity and enrollment |
| Secondary source | Timetable; facilities inspection |
| Grain | Campus-class-term |
| Data fields | seats, enrolled, utilization, room constraints |
| Governance | Safety limits |
| SQL tables | sections;enrollments |
| Primary for | F23, F29 |
| Secondary for | F21, F31 |

### D21 — Finance
| Dimension | Specification |
| --- | --- |
| Primary source | General ledger and payroll allocations |
| Secondary source | Fees, procurement, bank reconciliation |
| Grain | Account-cost center-month |
| Data fields | revenue, direct cost, overhead, payroll, margin |
| Governance | Restricted; allocation documented |
| SQL tables | finance_entries |
| Primary for | F21, F26, F29, F31 |
| Secondary for | F20, F24, F32, F35 |

### D22 — HR
| Dimension | Specification |
| --- | --- |
| Primary source | HR master and verified employment events |
| Secondary source | Attendance; training; exit interview |
| Grain | Employee-month/event |
| Data fields | role, tenure, workload, compensation, exit, training |
| Governance | No automated employment decisions |
| SQL tables | hr_records;staff_assignments |
| Primary for | F22, F28, F29 |
| Secondary for | F02, F03, F21, F35 |

### D23 — Activities
| Dimension | Specification |
| --- | --- |
| Primary source | Approved participation/certificate record |
| Secondary source | Teacher nomination; event attendance |
| Grain | Student-event |
| Data fields | activity, role, result, certificate |
| Governance | Consent for publicity |
| SQL tables | activities;activity_participants |
| Primary for | F25 |
| Secondary for | F18 |

### D24 — Feedback
| Dimension | Specification |
| --- | --- |
| Primary source | Direct survey response or query rating |
| Secondary source | Interview; support ticket; complaint |
| Grain | Respondent-survey |
| Data fields | rating, response, date, cohort, response rate |
| Governance | Anonymize; sampling bias |
| SQL tables | feedback |
| Primary for |  |
| Secondary for | F15, F21, F22, F28, F31, F32, F34 |

### D25 — Digital usage
| Dimension | Specification |
| --- | --- |
| Primary source | First-party application event telemetry |
| Secondary source | Support tickets; usability sessions |
| Grain | User-event |
| Data fields | feature, action, duration, error, device, consent |
| Governance | Minimize telemetry; no surveillance |
| SQL tables | usage_events |
| Primary for | F34 |
| Secondary for | F27, F28, F31, F33 |

### D26 — External benchmark
| Dimension | Specification |
| --- | --- |
| Primary source | Authorized anonymized peer dataset / official statistics |
| Secondary source | Published research; accreditation reports |
| Grain | Cohort-period |
| Data fields | metric, definition, sample size, region, school type |
| Governance | Minimum cohort; no reidentification |
| SQL tables | benchmarks |
| Primary for | F32 |
| Secondary for |  |

### D27 — Market
| Dimension | Specification |
| --- | --- |
| Primary source | Verified market research / official school registry |
| Secondary source | Competitor public pricing; interviews |
| Grain | Market-segment-period |
| Data fields | school count, segment, price, demand, region |
| Governance | Date and provenance; validate locally |
| SQL tables | market_metrics |
| Primary for |  |
| Secondary for | F23, F31, F32 |

### D28 — Risk/consent
| Dimension | Specification |
| --- | --- |
| Primary source | Consent ledger and access audit logs |
| Secondary source | Policy register; incident report |
| Grain | Permission/event |
| Data fields | purpose, legal basis, grant/revoke, access, retention, incident |
| Governance | Least privilege; revocation and deletion |
| SQL tables | consents;privacy_requests;events |
| Primary for | F27, F33, F35 |
| Secondary for | F26 |

### D29 — Product economics
| Dimension | Specification |
| --- | --- |
| Primary source | Contract, billing and service cost ledger |
| Secondary source | CRM funnel; usage; support effort |
| Grain | Customer-month |
| Data fields | ARR, CAC, churn, gross margin, implementation cost |
| Governance | Separate estimates from actuals |
| SQL tables | product_metrics |
| Primary for | F31 |
| Secondary for |  |

## 8. Workflow state-machine registry
| journey | tables | states | events | actors | rules_pending_implementation |
| --- | --- | --- | --- | --- | --- |
| reminder | actions | open>notified>closed | action.requested;notification.sent;action.closed | owner / principal | dedupe per action+recipient+channel; close on source resolution |
| parent query | parent_queries;query_replies | open>assigned>replied>closed | query.created;query.assigned;query.replied;query.overdue | parent / teacher / accounts / principal | learning, behaviour, meeting→teacher; fees→accounts; other→principal; overdue SLA configurable |
| cover | staff_attendance;leave_requests;periods;cover_assignments | open>assigned>completed | staff.absent;leave.approved;cover.opened;cover.assigned | principal | same slot conflict check; least workload; manual override logged |
| homework | homework;homework_records | pending>submitted>checked OR pending>missing | homework.set;homework.submitted;homework.checked;homework.overdue;homework.two_misses | teacher / principal | two consecutive misses per student and subject; check deadline |
| intervention | observations;assessment_results;interventions;intervention_reviews | draft>submitted>approved>active>closed OR returned | observation.recorded;intervention.proposed;intervention.approved;intervention.reviewed | teacher / section head | baseline/target comparable; no automatic high-stakes decisions |
| lesson plan | lesson_plans;lesson_sessions | draft>submitted>approved>delivered OR returned | lesson.submitted;lesson.approved;lesson.returned;lesson.delivered | teacher / section head / coordinator | approval before delivery; reflection |
| supplies | supply_requests;stock_movements;purchase_orders | requested>issued OR ordered>approved>received>issued | supply.requested;purchase.approved;stock.received;stock.issued | teacher / coordinator / principal | lock SKU; no negative stock; receipt and issue atomic |

## 9. Event and trigger registry
| event | journey | entity_tables | producer | payload_minimum | delivery | implementation |
| --- | --- | --- | --- | --- | --- | --- |
| action.requested | reminder | actions | owner / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| notification.sent | reminder | actions | owner / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| action.closed | reminder | actions | owner / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| query.created | parent query | parent_queries;query_replies | parent / teacher / accounts / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| query.assigned | parent query | parent_queries;query_replies | parent / teacher / accounts / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| query.replied | parent query | parent_queries;query_replies | parent / teacher / accounts / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| query.overdue | parent query | parent_queries;query_replies | parent / teacher / accounts / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| staff.absent | cover | staff_attendance;leave_requests;periods;cover_assignments | principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| leave.approved | cover | staff_attendance;leave_requests;periods;cover_assignments | principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| cover.opened | cover | staff_attendance;leave_requests;periods;cover_assignments | principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| cover.assigned | cover | staff_attendance;leave_requests;periods;cover_assignments | principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| homework.set | homework | homework;homework_records | teacher / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| homework.submitted | homework | homework;homework_records | teacher / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| homework.checked | homework | homework;homework_records | teacher / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| homework.overdue | homework | homework;homework_records | teacher / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| homework.two_misses | homework | homework;homework_records | teacher / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| observation.recorded | intervention | observations;assessment_results;interventions;intervention_reviews | teacher / section head | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| intervention.proposed | intervention | observations;assessment_results;interventions;intervention_reviews | teacher / section head | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| intervention.approved | intervention | observations;assessment_results;interventions;intervention_reviews | teacher / section head | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| intervention.reviewed | intervention | observations;assessment_results;interventions;intervention_reviews | teacher / section head | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| lesson.submitted | lesson plan | lesson_plans;lesson_sessions | teacher / section head / coordinator | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| lesson.approved | lesson plan | lesson_plans;lesson_sessions | teacher / section head / coordinator | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| lesson.returned | lesson plan | lesson_plans;lesson_sessions | teacher / section head / coordinator | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| lesson.delivered | lesson plan | lesson_plans;lesson_sessions | teacher / section head / coordinator | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| supply.requested | supplies | supply_requests;stock_movements;purchase_orders | teacher / coordinator / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| purchase.approved | supplies | supply_requests;stock_movements;purchase_orders | teacher / coordinator / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| stock.received | supplies | supply_requests;stock_movements;purchase_orders | teacher / coordinator / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |
| stock.issued | supplies | supply_requests;stock_movements;purchase_orders | teacher / coordinator / principal | school_id;entity_id;actor_id;occurred_at;correlation_id;changed_fields (no sensitive free text) | transactional outbox; idempotent consumer | contract only; worker not built |

## 10. Economics atlas
Business selection shows shared capabilities: a capability is shared if it appears in more than one selected model, unique otherwise. Shared identity, hosting, support, security, workflow engine and onboarding costs are allocated once. Incremental drivers include advanced analytics, partner API fees, training, content licensing and additional support.

| Illustrative USD parameter | Default |
| --- | --- |
| Schools | 2 |
| Students | 1000 |
| Monthly USD / student | 2 |
| One-time fee / school | 300 |
| Monthly infrastructure | 150 |
| Monthly support & operations | 500 |
| Monthly module fee / adopting school | 100 |
| Module adoption % | 50 |
| One-time deployment cost | 1000 |

Monthly revenue = students × price + schools × module fee × adoption rate = $2,100. Monthly contribution before other costs = revenue − infrastructure − support = $1,450. Year-one illustrative contribution = 12 × monthly contribution + schools × implementation fee − setup cost = $17,000. Excludes acquisition, product development, taxes, payment/WhatsApp/AI usage and unmodeled overhead. Not EBITDA. Commercial assumptions are illustrative, not validated.

## 11. Engineering atlas — SQL data dictionary
Source: Engineering V1 snapshot embedded in the atlas. PostgreSQL execution, row-level security, and end-to-end workflow tests are not verified.

### `schools`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | platform | system generated |
| name | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| timezone | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | platform | system generated |

### `people`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D01 | system generated |
| school_id | uuid | no |  | schools | D01 | authoritative workflow/import; see source matrix |
| display_name | text | no |  |  | D01 | authoritative workflow/import; see source matrix |
| kind | text | no |  |  | D01 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D01 | system generated |

### `memberships`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D01 | system generated |
| school_id | uuid | no |  | schools | D01 | authoritative workflow/import; see source matrix |
| person_id | uuid | no |  | people | D01 | authoritative workflow/import; see source matrix |
| auth_user_id | uuid | no |  |  | D01 | authoritative workflow/import; see source matrix |
| role | text | no |  |  | D01 | authoritative workflow/import; see source matrix |
| active | boolean | no |  |  | D01 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D01 | system generated |

### `sections`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D01;D20 | system generated |
| school_id | uuid | no |  | schools | D01;D20 | authoritative workflow/import; see source matrix |
| name | text | no |  |  | D01;D20 | authoritative workflow/import; see source matrix |
| grade | text | no |  |  | D01;D20 | authoritative workflow/import; see source matrix |
| capacity | integer | no |  |  | D01;D20 | authoritative workflow/import; see source matrix |
| academic_year | text | no |  |  | D01;D20 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D01;D20 | system generated |

### `enrollments`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D01;D20 | system generated |
| school_id | uuid | no |  | schools | D01;D20 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D01;D20 | authoritative workflow/import; see source matrix |
| section_id | uuid | no |  | sections | D01;D20 | authoritative workflow/import; see source matrix |
| start_on | date | no |  |  | D01;D20 | authoritative workflow/import; see source matrix |
| end_on | date | yes |  |  | D01;D20 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D01;D20 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D01;D20 | system generated |

### `guardian_links`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D01 | system generated |
| school_id | uuid | no |  | schools | D01 | authoritative workflow/import; see source matrix |
| guardian_id | uuid | no |  | people | D01 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D01 | authoritative workflow/import; see source matrix |
| verified | boolean | no |  |  | D01 | authoritative workflow/import; see source matrix |
| access_granted | boolean | no |  |  | D01 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D01 | system generated |

### `staff_assignments`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D04;D22 | system generated |
| school_id | uuid | no |  | schools | D04;D22 | authoritative workflow/import; see source matrix |
| teacher_id | uuid | no |  | people | D04;D22 | authoritative workflow/import; see source matrix |
| section_id | uuid | no |  | sections | D04;D22 | authoritative workflow/import; see source matrix |
| subject | text | no |  |  | D04;D22 | authoritative workflow/import; see source matrix |
| active | boolean | no |  |  | D04;D22 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D04;D22 | system generated |

### `student_attendance`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D02 | system generated |
| school_id | uuid | no |  | schools | D02 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D02 | authoritative workflow/import; see source matrix |
| section_id | uuid | no |  | sections | D02 | authoritative workflow/import; see source matrix |
| day | date | no |  |  | D02 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D02 | authoritative workflow/import; see source matrix |
| recorder_id | uuid | no |  | people | D02 | authoritative workflow/import; see source matrix |
| reason | text | no |  |  | D02 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D02 | system generated |

### `staff_attendance`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D03 | system generated |
| school_id | uuid | no |  | schools | D03 | authoritative workflow/import; see source matrix |
| teacher_id | uuid | no |  | people | D03 | authoritative workflow/import; see source matrix |
| day | date | no |  |  | D03 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D03 | authoritative workflow/import; see source matrix |
| recorder_id | uuid | no |  | people | D03 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D03 | system generated |

### `leave_requests`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D03 | system generated |
| school_id | uuid | no |  | schools | D03 | authoritative workflow/import; see source matrix |
| teacher_id | uuid | no |  | people | D03 | authoritative workflow/import; see source matrix |
| start_on | date | no |  |  | D03 | authoritative workflow/import; see source matrix |
| end_on | date | yes |  |  | D03 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D03 | authoritative workflow/import; see source matrix |
| approver_id | uuid | yes |  | people | D03 | authoritative workflow/import; see source matrix |
| reason | text | no |  |  | D03 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D03 | system generated |

### `periods`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D04 | system generated |
| school_id | uuid | no |  | schools | D04 | authoritative workflow/import; see source matrix |
| section_id | uuid | no |  | sections | D04 | authoritative workflow/import; see source matrix |
| teacher_id | uuid | no |  | people | D04 | authoritative workflow/import; see source matrix |
| subject | text | no |  |  | D04 | authoritative workflow/import; see source matrix |
| day | date | no |  |  | D04 | authoritative workflow/import; see source matrix |
| slot | integer | no |  |  | D04 | authoritative workflow/import; see source matrix |
| room | text | no |  |  | D04 | authoritative workflow/import; see source matrix |
| version | integer | no |  |  | D04 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D04 | system generated |

### `cover_assignments`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D05 | system generated |
| school_id | uuid | no |  | schools | D05 | authoritative workflow/import; see source matrix |
| period_id | uuid | no |  | periods | D05 | authoritative workflow/import; see source matrix |
| substitute_id | uuid | yes |  | people | D05 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D05 | authoritative workflow/import; see source matrix |
| assigned_by | uuid | yes |  | people | D05 | authoritative workflow/import; see source matrix |
| assigned_at | timestamptz | yes |  |  | D05 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D05 | system generated |

### `objectives`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D06 | system generated |
| school_id | uuid | no |  | schools | D06 | authoritative workflow/import; see source matrix |
| grade | text | no |  |  | D06 | authoritative workflow/import; see source matrix |
| subject | text | no |  |  | D06 | authoritative workflow/import; see source matrix |
| standard | text | no |  |  | D06 | authoritative workflow/import; see source matrix |
| version | text | no |  |  | D06 | authoritative workflow/import; see source matrix |
| expected_week | integer | no |  |  | D06 | authoritative workflow/import; see source matrix |
| description | text | no |  |  | D06 | authoritative workflow/import; see source matrix |
| prerequisite_id | uuid | yes |  | objectives | D06 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D06 | system generated |

### `lesson_plans`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D07 | system generated |
| school_id | uuid | no |  | schools | D07 | authoritative workflow/import; see source matrix |
| teacher_id | uuid | no |  | people | D07 | authoritative workflow/import; see source matrix |
| section_id | uuid | no |  | sections | D07 | authoritative workflow/import; see source matrix |
| objective_id | uuid | no |  | objectives | D07 | authoritative workflow/import; see source matrix |
| week_start | date | no |  |  | D07 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D07 | authoritative workflow/import; see source matrix |
| content | jsonb | no |  |  | D07 | authoritative workflow/import; see source matrix |
| approver_id | uuid | yes |  | people | D07 | authoritative workflow/import; see source matrix |
| reflection | text | yes |  |  | D07 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D07 | system generated |

### `lesson_sessions`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D07 | system generated |
| school_id | uuid | no |  | schools | D07 | authoritative workflow/import; see source matrix |
| plan_id | uuid | no |  | lesson_plans | D07 | authoritative workflow/import; see source matrix |
| period_id | uuid | yes |  | periods | D07 | authoritative workflow/import; see source matrix |
| mode | text | no |  |  | D07 | authoritative workflow/import; see source matrix |
| delivered_at | timestamptz | yes |  |  | D07 | authoritative workflow/import; see source matrix |
| notes | text | yes |  |  | D07 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D07 | system generated |

### `lesson_participants`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D07 | system generated |
| school_id | uuid | no |  | schools | D07 | authoritative workflow/import; see source matrix |
| session_id | uuid | no |  | lesson_sessions | D07 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D07 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D07 | system generated |

### `homework`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D08 | system generated |
| school_id | uuid | no |  | schools | D08 | authoritative workflow/import; see source matrix |
| teacher_id | uuid | no |  | people | D08 | authoritative workflow/import; see source matrix |
| section_id | uuid | no |  | sections | D08 | authoritative workflow/import; see source matrix |
| objective_id | uuid | yes |  | objectives | D08 | authoritative workflow/import; see source matrix |
| title | text | no |  |  | D08 | authoritative workflow/import; see source matrix |
| due_at | timestamptz | no |  |  | D08 | authoritative workflow/import; see source matrix |
| check_due_at | timestamptz | no |  |  | D08 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D08 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D08 | system generated |

### `homework_records`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D08 | system generated |
| school_id | uuid | no |  | schools | D08 | authoritative workflow/import; see source matrix |
| homework_id | uuid | no |  | homework | D08 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D08 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D08 | authoritative workflow/import; see source matrix |
| submitted_at | timestamptz | yes |  |  | D08 | authoritative workflow/import; see source matrix |
| checked_at | timestamptz | yes |  |  | D08 | authoritative workflow/import; see source matrix |
| feedback | text | yes |  |  | D08 | authoritative workflow/import; see source matrix |
| score | numeric | yes |  |  | D08 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D08 | system generated |

### `assessments`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D09 | system generated |
| school_id | uuid | no |  | schools | D09 | authoritative workflow/import; see source matrix |
| section_id | uuid | no |  | sections | D09 | authoritative workflow/import; see source matrix |
| teacher_id | uuid | no |  | people | D09 | authoritative workflow/import; see source matrix |
| title | text | no |  |  | D09 | authoritative workflow/import; see source matrix |
| day | date | no |  |  | D09 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D09 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D09 | system generated |

### `assessment_items`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D09 | system generated |
| school_id | uuid | no |  | schools | D09 | authoritative workflow/import; see source matrix |
| assessment_id | uuid | no |  | assessments | D09 | authoritative workflow/import; see source matrix |
| objective_id | uuid | no |  | objectives | D09 | authoritative workflow/import; see source matrix |
| max_score | numeric | no |  |  | D09 | authoritative workflow/import; see source matrix |
| rubric | text | no |  |  | D09 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D09 | system generated |

### `assessment_results`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D09 | system generated |
| school_id | uuid | no |  | schools | D09 | authoritative workflow/import; see source matrix |
| item_id | uuid | no |  | assessment_items | D09 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D09 | authoritative workflow/import; see source matrix |
| attempt | integer | no |  |  | D09 | authoritative workflow/import; see source matrix |
| suggested_score | numeric | yes |  |  | D09 | authoritative workflow/import; see source matrix |
| confirmed_score | numeric | yes |  |  | D09 | authoritative workflow/import; see source matrix |
| confirmed_by | uuid | yes |  | people | D09 | authoritative workflow/import; see source matrix |
| published_at | timestamptz | yes |  |  | D09 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D09 | system generated |

### `observations`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D10 | system generated |
| school_id | uuid | no |  | schools | D10 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D10 | authoritative workflow/import; see source matrix |
| objective_id | uuid | no |  | objectives | D10 | authoritative workflow/import; see source matrix |
| teacher_id | uuid | no |  | people | D10 | authoritative workflow/import; see source matrix |
| stage | text | no |  |  | D10 | authoritative workflow/import; see source matrix |
| evidence | text | no |  |  | D10 | authoritative workflow/import; see source matrix |
| confidence | numeric | yes |  |  | D10 | authoritative workflow/import; see source matrix |
| observed_at | timestamptz | no |  |  | D10 | authoritative workflow/import; see source matrix |
| shared | boolean | no |  |  | D10 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D10 | system generated |

### `interventions`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D11 | system generated |
| school_id | uuid | no |  | schools | D11 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D11 | authoritative workflow/import; see source matrix |
| objective_id | uuid | no |  | objectives | D11 | authoritative workflow/import; see source matrix |
| owner_id | uuid | no |  | people | D11 | authoritative workflow/import; see source matrix |
| approver_id | uuid | yes |  | people | D11 | authoritative workflow/import; see source matrix |
| baseline | numeric | no |  |  | D11 | authoritative workflow/import; see source matrix |
| target | numeric | no |  |  | D11 | authoritative workflow/import; see source matrix |
| review_on | date | no |  |  | D11 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D11 | authoritative workflow/import; see source matrix |
| strategy | text | no |  |  | D11 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D11 | system generated |

### `intervention_evidence`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D11 | system generated |
| school_id | uuid | no |  | schools | D11 | authoritative workflow/import; see source matrix |
| intervention_id | uuid | no |  | interventions | D11 | authoritative workflow/import; see source matrix |
| observation_id | uuid | no |  | observations | D11 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D11 | system generated |

### `intervention_reviews`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D11 | system generated |
| school_id | uuid | no |  | schools | D11 | authoritative workflow/import; see source matrix |
| intervention_id | uuid | no |  | interventions | D11 | authoritative workflow/import; see source matrix |
| reviewer_id | uuid | no |  | people | D11 | authoritative workflow/import; see source matrix |
| result | numeric | no |  |  | D11 | authoritative workflow/import; see source matrix |
| decision | text | no |  |  | D11 | authoritative workflow/import; see source matrix |
| reviewed_at | timestamptz | no |  |  | D11 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D11 | system generated |

### `behaviour_records`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D12 | system generated |
| school_id | uuid | no |  | schools | D12 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D12 | authoritative workflow/import; see source matrix |
| recorder_id | uuid | no |  | people | D12 | authoritative workflow/import; see source matrix |
| category | text | no |  |  | D12 | authoritative workflow/import; see source matrix |
| context | text | no |  |  | D12 | authoritative workflow/import; see source matrix |
| severity | text | no |  |  | D12 | authoritative workflow/import; see source matrix |
| response | text | no |  |  | D12 | authoritative workflow/import; see source matrix |
| followup_on | date | yes |  |  | D12 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D12 | system generated |

### `inclusion_plans`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D13 | system generated |
| school_id | uuid | no |  | schools | D13 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D13 | authoritative workflow/import; see source matrix |
| owner_id | uuid | no |  | people | D13 | authoritative workflow/import; see source matrix |
| accommodation | text | no |  |  | D13 | authoritative workflow/import; see source matrix |
| goal | text | no |  |  | D13 | authoritative workflow/import; see source matrix |
| review_on | date | no |  |  | D13 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D13 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D13 | system generated |

### `parent_queries`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D14 | system generated |
| school_id | uuid | no |  | schools | D14 | authoritative workflow/import; see source matrix |
| guardian_id | uuid | no |  | people | D14 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D14 | authoritative workflow/import; see source matrix |
| assignee_id | uuid | no |  | people | D14 | authoritative workflow/import; see source matrix |
| topic | text | no |  |  | D14 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D14 | authoritative workflow/import; see source matrix |
| due_at | timestamptz | no |  |  | D14 | authoritative workflow/import; see source matrix |
| question | text | no |  |  | D14 | authoritative workflow/import; see source matrix |
| rating | integer | yes |  |  | D14 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D14 | system generated |

### `query_replies`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D14 | system generated |
| school_id | uuid | no |  | schools | D14 | authoritative workflow/import; see source matrix |
| query_id | uuid | no |  | parent_queries | D14 | authoritative workflow/import; see source matrix |
| sender_id | uuid | no |  | people | D14 | authoritative workflow/import; see source matrix |
| body | text | no |  |  | D14 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D14 | system generated |

### `notifications`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D14 | system generated |
| school_id | uuid | no |  | schools | D14 | authoritative workflow/import; see source matrix |
| recipient_id | uuid | no |  | people | D14 | authoritative workflow/import; see source matrix |
| channel | text | no |  |  | D14 | authoritative workflow/import; see source matrix |
| template_key | text | no |  |  | D14 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D14 | authoritative workflow/import; see source matrix |
| dedupe_key | text | no |  |  | D14 | authoritative workflow/import; see source matrix |
| delivered_at | timestamptz | yes |  |  | D14 | authoritative workflow/import; see source matrix |
| read_at | timestamptz | yes |  |  | D14 | authoritative workflow/import; see source matrix |
| provider_id | text | yes |  |  | D14 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D14 | system generated |

### `meetings`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D15 | system generated |
| school_id | uuid | no |  | schools | D15 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D15 | authoritative workflow/import; see source matrix |
| organizer_id | uuid | no |  | people | D15 | authoritative workflow/import; see source matrix |
| guardian_id | uuid | no |  | people | D15 | authoritative workflow/import; see source matrix |
| starts_at | timestamptz | no |  |  | D15 | authoritative workflow/import; see source matrix |
| purpose | text | no |  |  | D15 | authoritative workflow/import; see source matrix |
| outcome | text | yes |  |  | D15 | authoritative workflow/import; see source matrix |
| next_action | text | yes |  |  | D15 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D15 | system generated |

### `actions`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D14 | system generated |
| school_id | uuid | no |  | schools | D14 | authoritative workflow/import; see source matrix |
| owner_id | uuid | no |  | people | D14 | authoritative workflow/import; see source matrix |
| entity_type | text | no |  |  | D14 | authoritative workflow/import; see source matrix |
| entity_id | uuid | no |  |  | D14 | authoritative workflow/import; see source matrix |
| kind | text | no |  |  | D14 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D14 | authoritative workflow/import; see source matrix |
| due_at | timestamptz | no |  |  | D14 | authoritative workflow/import; see source matrix |
| dedupe_key | text | no |  |  | D14 | authoritative workflow/import; see source matrix |
| closed_at | timestamptz | yes |  |  | D14 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D14 | system generated |

### `inventory_items`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D16 | system generated |
| school_id | uuid | no |  | schools | D16 | authoritative workflow/import; see source matrix |
| sku | text | no |  |  | D16 | authoritative workflow/import; see source matrix |
| name | text | no |  |  | D16 | authoritative workflow/import; see source matrix |
| reorder_level | integer | no |  |  | D16 | authoritative workflow/import; see source matrix |
| unit_cost | numeric | no |  |  | D16 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D16 | system generated |

### `stock_movements`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D16 | system generated |
| school_id | uuid | no |  | schools | D16 | authoritative workflow/import; see source matrix |
| item_id | uuid | no |  | inventory_items | D16 | authoritative workflow/import; see source matrix |
| quantity | integer | no |  |  | D16 | authoritative workflow/import; see source matrix |
| kind | text | no |  |  | D16 | authoritative workflow/import; see source matrix |
| recorder_id | uuid | no |  | people | D16 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D16 | system generated |

### `supply_requests`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D16 | system generated |
| school_id | uuid | no |  | schools | D16 | authoritative workflow/import; see source matrix |
| teacher_id | uuid | no |  | people | D16 | authoritative workflow/import; see source matrix |
| item_id | uuid | no |  | inventory_items | D16 | authoritative workflow/import; see source matrix |
| quantity | integer | no |  |  | D16 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D16 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D16 | system generated |

### `purchase_orders`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D17 | system generated |
| school_id | uuid | no |  | schools | D17 | authoritative workflow/import; see source matrix |
| request_id | uuid | no |  | supply_requests | D17 | authoritative workflow/import; see source matrix |
| item_id | uuid | no |  | inventory_items | D17 | authoritative workflow/import; see source matrix |
| vendor | text | no |  |  | D17 | authoritative workflow/import; see source matrix |
| quantity | integer | no |  |  | D17 | authoritative workflow/import; see source matrix |
| unit_cost | numeric | no |  |  | D17 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D17 | authoritative workflow/import; see source matrix |
| approved_by | uuid | yes |  | people | D17 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D17 | system generated |

### `fee_invoices`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D18 | system generated |
| school_id | uuid | no |  | schools | D18 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D18 | authoritative workflow/import; see source matrix |
| amount | numeric | no |  |  | D18 | authoritative workflow/import; see source matrix |
| due_on | date | no |  |  | D18 | authoritative workflow/import; see source matrix |
| waiver | numeric | no |  |  | D18 | authoritative workflow/import; see source matrix |
| external_id | text | yes |  |  | D18 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D18 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D18 | system generated |

### `fee_payments`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D18 | system generated |
| school_id | uuid | no |  | schools | D18 | authoritative workflow/import; see source matrix |
| invoice_id | uuid | no |  | fee_invoices | D18 | authoritative workflow/import; see source matrix |
| amount | numeric | no |  |  | D18 | authoritative workflow/import; see source matrix |
| paid_at | timestamptz | no |  |  | D18 | authoritative workflow/import; see source matrix |
| external_id | text | no |  |  | D18 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D18 | system generated |

### `admissions`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D19 | system generated |
| school_id | uuid | no |  | schools | D19 | authoritative workflow/import; see source matrix |
| candidate_ref | text | no |  |  | D19 | authoritative workflow/import; see source matrix |
| section_id | uuid | no |  | sections | D19 | authoritative workflow/import; see source matrix |
| source | text | no |  |  | D19 | authoritative workflow/import; see source matrix |
| stage | text | no |  |  | D19 | authoritative workflow/import; see source matrix |
| reason | text | yes |  |  | D19 | authoritative workflow/import; see source matrix |
| acquisition_cost | numeric | yes |  |  | D19 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D19 | system generated |

### `finance_entries`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D21 | system generated |
| school_id | uuid | no |  | schools | D21 | authoritative workflow/import; see source matrix |
| category | text | no |  |  | D21 | authoritative workflow/import; see source matrix |
| amount | numeric | no |  |  | D21 | authoritative workflow/import; see source matrix |
| day | date | no |  |  | D21 | authoritative workflow/import; see source matrix |
| external_id | text | no |  |  | D21 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D21 | system generated |

### `hr_records`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D22 | system generated |
| school_id | uuid | no |  | schools | D22 | authoritative workflow/import; see source matrix |
| teacher_id | uuid | no |  | people | D22 | authoritative workflow/import; see source matrix |
| hire_on | date | no |  |  | D22 | authoritative workflow/import; see source matrix |
| exit_on | date | yes |  |  | D22 | authoritative workflow/import; see source matrix |
| salary | numeric | yes |  |  | D22 | authoritative workflow/import; see source matrix |
| training_hours | numeric | no |  |  | D22 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D22 | system generated |

### `activities`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D23 | system generated |
| school_id | uuid | no |  | schools | D23 | authoritative workflow/import; see source matrix |
| title | text | no |  |  | D23 | authoritative workflow/import; see source matrix |
| day | date | no |  |  | D23 | authoritative workflow/import; see source matrix |
| category | text | no |  |  | D23 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D23 | system generated |

### `activity_participants`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D23 | system generated |
| school_id | uuid | no |  | schools | D23 | authoritative workflow/import; see source matrix |
| activity_id | uuid | no |  | activities | D23 | authoritative workflow/import; see source matrix |
| student_id | uuid | no |  | people | D23 | authoritative workflow/import; see source matrix |
| result | text | yes |  |  | D23 | authoritative workflow/import; see source matrix |
| certificate_ref | text | yes |  |  | D23 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D23 | system generated |

### `feedback`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D24 | system generated |
| school_id | uuid | no |  | schools | D24 | authoritative workflow/import; see source matrix |
| author_id | uuid | no |  | people | D24 | authoritative workflow/import; see source matrix |
| topic | text | no |  |  | D24 | authoritative workflow/import; see source matrix |
| rating | integer | no |  |  | D24 | authoritative workflow/import; see source matrix |
| response | text | yes |  |  | D24 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D24 | system generated |

### `usage_events`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D25 | system generated |
| school_id | uuid | no |  | schools | D25 | authoritative workflow/import; see source matrix |
| person_id | uuid | yes |  | people | D25 | authoritative workflow/import; see source matrix |
| feature_id | text | no |  |  | D25 | authoritative workflow/import; see source matrix |
| action | text | no |  |  | D25 | authoritative workflow/import; see source matrix |
| duration_ms | integer | yes |  |  | D25 | authoritative workflow/import; see source matrix |
| error_code | text | yes |  |  | D25 | authoritative workflow/import; see source matrix |
| device_class | text | yes |  |  | D25 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D25 | system generated |

### `benchmarks`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D26 | system generated |
| school_id | uuid | no |  | schools | D26 | authoritative workflow/import; see source matrix |
| metric | text | no |  |  | D26 | authoritative workflow/import; see source matrix |
| definition_version | text | no |  |  | D26 | authoritative workflow/import; see source matrix |
| sample_size | integer | no |  |  | D26 | authoritative workflow/import; see source matrix |
| region | text | no |  |  | D26 | authoritative workflow/import; see source matrix |
| school_type | text | no |  |  | D26 | authoritative workflow/import; see source matrix |
| value | numeric | no |  |  | D26 | authoritative workflow/import; see source matrix |
| period_start | date | no |  |  | D26 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D26 | system generated |

### `market_metrics`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D27 | system generated |
| school_id | uuid | no |  | schools | D27 | authoritative workflow/import; see source matrix |
| segment | text | no |  |  | D27 | authoritative workflow/import; see source matrix |
| region | text | no |  |  | D27 | authoritative workflow/import; see source matrix |
| metric | text | no |  |  | D27 | authoritative workflow/import; see source matrix |
| value | numeric | no |  |  | D27 | authoritative workflow/import; see source matrix |
| source_ref | text | no |  |  | D27 | authoritative workflow/import; see source matrix |
| observed_on | date | no |  |  | D27 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D27 | system generated |

### `consents`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D28 | system generated |
| school_id | uuid | no |  | schools | D28 | authoritative workflow/import; see source matrix |
| person_id | uuid | no |  | people | D28 | authoritative workflow/import; see source matrix |
| student_id | uuid | yes |  | people | D28 | authoritative workflow/import; see source matrix |
| purpose | text | no |  |  | D28 | authoritative workflow/import; see source matrix |
| legal_basis | text | no |  |  | D28 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D28 | authoritative workflow/import; see source matrix |
| effective_at | timestamptz | no |  |  | D28 | authoritative workflow/import; see source matrix |
| source_ref | text | no |  |  | D28 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D28 | system generated |

### `privacy_requests`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D28 | system generated |
| school_id | uuid | no |  | schools | D28 | authoritative workflow/import; see source matrix |
| person_id | uuid | no |  | people | D28 | authoritative workflow/import; see source matrix |
| kind | text | no |  |  | D28 | authoritative workflow/import; see source matrix |
| status | text | no |  |  | D28 | authoritative workflow/import; see source matrix |
| due_on | date | no |  |  | D28 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D28 | system generated |

### `product_metrics`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D29 | system generated |
| school_id | uuid | no |  | schools | D29 | authoritative workflow/import; see source matrix |
| metric | text | no |  |  | D29 | authoritative workflow/import; see source matrix |
| value | numeric | no |  |  | D29 | authoritative workflow/import; see source matrix |
| period_start | date | no |  |  | D29 | authoritative workflow/import; see source matrix |
| source_ref | text | no |  |  | D29 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D29 | system generated |

### `kpi_definitions`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | platform | system generated |
| school_id | uuid | no |  | schools | platform | authoritative workflow/import; see source matrix |
| metric_key | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| formula_version | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| target | numeric | no |  |  | platform | authoritative workflow/import; see source matrix |
| alert_threshold | numeric | no |  |  | platform | authoritative workflow/import; see source matrix |
| owner_id | uuid | no |  | people | platform | authoritative workflow/import; see source matrix |
| frequency | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | platform | system generated |

### `kpi_snapshots`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | platform | system generated |
| school_id | uuid | no |  | schools | platform | authoritative workflow/import; see source matrix |
| definition_id | uuid | no |  | kpi_definitions | platform | authoritative workflow/import; see source matrix |
| period_start | date | no |  |  | platform | authoritative workflow/import; see source matrix |
| value | numeric | yes |  |  | platform | authoritative workflow/import; see source matrix |
| numerator | numeric | yes |  |  | platform | authoritative workflow/import; see source matrix |
| denominator | numeric | yes |  |  | platform | authoritative workflow/import; see source matrix |
| evidence_ref | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | platform | system generated |

### `risk_signals`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | platform | system generated |
| school_id | uuid | no |  | schools | platform | authoritative workflow/import; see source matrix |
| student_id | uuid | yes |  | people | platform | authoritative workflow/import; see source matrix |
| model_version | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| kind | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| score | numeric | no |  |  | platform | authoritative workflow/import; see source matrix |
| evidence_ref | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| status | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| reviewed_by | uuid | yes |  | people | platform | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | platform | system generated |

### `integration_inbox`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | platform | system generated |
| school_id | uuid | no |  | schools | platform | authoritative workflow/import; see source matrix |
| provider | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| external_id | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| payload | jsonb | no |  |  | platform | authoritative workflow/import; see source matrix |
| status | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| received_at | timestamptz | no |  |  | platform | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | platform | system generated |

### `events`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | D28 | system generated |
| school_id | uuid | no |  | schools | D28 | authoritative workflow/import; see source matrix |
| actor_id | uuid | yes |  | people | D28 | authoritative workflow/import; see source matrix |
| event_type | text | no |  |  | D28 | authoritative workflow/import; see source matrix |
| entity_type | text | no |  |  | D28 | authoritative workflow/import; see source matrix |
| entity_id | uuid | no |  |  | D28 | authoritative workflow/import; see source matrix |
| payload | jsonb | no |  |  | D28 | authoritative workflow/import; see source matrix |
| correlation_id | uuid | yes |  |  | D28 | authoritative workflow/import; see source matrix |
| occurred_at | timestamptz | no |  |  | D28 | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | D28 | system generated |

### `outbox`
| column | type | nullable | default | reference | domain | origin |
| --- | --- | --- | --- | --- | --- | --- |
| id | uuid | no | gen_random_uuid() |  | platform | system generated |
| school_id | uuid | no |  | schools | platform | authoritative workflow/import; see source matrix |
| event_id | uuid | no |  | events | platform | authoritative workflow/import; see source matrix |
| destination | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| status | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| attempts | integer | no |  |  | platform | authoritative workflow/import; see source matrix |
| next_attempt_at | timestamptz | no |  |  | platform | authoritative workflow/import; see source matrix |
| dedupe_key | text | no |  |  | platform | authoritative workflow/import; see source matrix |
| created_at | timestamptz | no | now() |  | platform | system generated |

## 12. Implementation status and limitations
- Demo statuses describe the original overview, not production verification. Production auth, database, backup, imports, ERPNext and real WhatsApp integration remain pending.
- The Journey Explorer is an architectural specification, not an operational permission engine or live child-data interface.
- V2.1 presents role display and permitted actions as combined interaction text. Detailed role-specific field allowlists, action-to-recipient contracts, real notification payloads and school-specific policies still need implementation and validation.
- Markdown is a static export, not the interactive website; the original hosted source remains the editing target.
- The current export includes the complete V2 structured data and the 35 V2.1 journey definitions inspected in GitHub.

