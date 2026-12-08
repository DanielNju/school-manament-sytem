# USER-FLOWS.md

Flows map to requirements (FR-xxx) and permissions (PERMISSIONS.md). Diagrams use Mermaid.

## Index
1. Login & first-time setup
2. School setup (Super Admin / Academic Admin)
3. Learner admission
4. Daily attendance
5. CBC Assessment, recording and locking
6. CBC Report Form generation & publication
7. Fee invoicing and payment
8. Waiver / bursary
9. Discipline incident
10. Boarding allocation & exeat
11. Parent & Learner portal
12. Online Admissions (Admissions Officer)
13. Public Website (Website Editor)
14. CBC Coordinator Workflow
15. Term close & year-end promotion
16. Library lending (summary)
17. Error and edge cases

---

## 1. Login & First-Time Setup
```mermaid
flowchart TD
  A[Open login page] --> B{Account active?}
  B -- No --> X[Show 'contact school admin']
  B -- Yes --> C[Enter email/phone + password]
  C --> D{Valid?}
  D -- No --> E[Error + attempt counter] --> C
  D -- Yes --> F{First login or temp password?}
  F -- Yes --> G[Force password change] --> H
  F -- No --> H{2FA required?}
  H -- Yes --> I[Enter OTP] --> J
  H -- No --> J[Issue tokens]
  J --> K[Redirect to role dashboard]
```
Rules: 5 failed attempts → 15-min lockout; refresh tokens rotate; forgot-password sends one-time link/OTP (FR-001 to FR-005).

## 2. School Setup (once per school)
```text
Super Admin
  1. School profile (name, logo, contacts)
  2. Create academic year → terms
  3. Define grades/forms → streams → class capacity
  4. Define departments → subjects → pathways
  5. Define grading scale + assessment types
  6. Define fee categories & houses/dormitories
  7. Create staff accounts and assign roles
  8. Import students (CSV) and guardians
  9. Activate the term
```
Blocking rule: attendance, marks and invoices cannot be created until an active year and term exist.

## 3. Learner Admission (Registrar / Admissions Officer)
```mermaid
sequenceDiagram
  actor R as Registrar
  participant S as System
  actor P as Parent
  R->>S: Create learner (bio, previous school)
  R->>S: Add guardians + upload documents
  S->>S: Generate admission number
  R->>S: Assign grade, stream, pathway, house, day/boarder
  S->>S: Create fee account + admission invoice
  S->>P: SMS/email with portal activation link
  P->>S: Activate account, set password
  S-->>R: Status = Active
```
Validations: duplicate detection (name + DOB + guardian phone), unique admission number, required guardian with phone.

## 4. Daily Attendance (Teacher)
```mermaid
flowchart TD
  A[Teacher opens Attendance] --> B[Select class + date/period]
  B --> C[List loads, default Present]
  C --> D[Mark exceptions: Absent / Late / Excused]
  D --> E[Submit]
  E --> F{Already submitted?}
  F -- Yes --> G[Edit allowed same day; later needs override]
  F -- No --> H[Save]
  H --> I[Queue parent notifications for Absent]
  I --> J[Update dashboard + reports]
```
Edge cases: substitute teacher, student transferred mid-day, public holiday (blocked by calendar).

## 5. CBC Assessment, Recording and Locking
```mermaid
flowchart TD
  A[Academic Admin: set term assessments + weights per learning area] --> B[Teachers record results: levels / marks / rubrics per learning area/strand]
  B --> C[Competency & values rated by class teacher/subject teachers]
  C --> D[Teachers submit for review]
  D --> E{CBC Coordinator review enabled?}
  E -- Yes --> F[CBC Coordinator reviews completeness & moderation] --> G
  E -- No --> G[Deputy Principal / Academic Head approves]
  G --> H{Approved?}
  H -- No --> I[Returned with reason] --> B
  H -- Yes --> J[Lock assessments]
  J --> K[System computes learning-area levels + flags learners needing support]
  K --> L[Teachers + class teacher add remarks]
  L --> M[Principal approves report forms]
  M --> N[Publish report forms]
  N --> O[Parents notified; view/download in portal]
```
Corrections after lock: Teacher requests unlock with reason → authorized approver approves → edit → relock → append-only audit entry with old/new values. Each submission and approval records reviewer, stage, decision, comment, and time. The active rating-scale version is pinned when the assessment is opened; later scale changes affect only a future term.

## 6. CBC Report Form Generation & Publication
```text
CBC Coordinator: check all assessments locked
   → run aggregation (learning-area levels from weighted assessments)
   → Teachers add strengths/areas-for-improvement/next-steps per learner per learning area
   → Class Teacher adds overall remark
   → CBC Coordinator reviews level distributions, flags support learners
   → Principal adds comment + approves
   → Generate CBC report forms (batch PDF job, per-level template)
   → Publish report forms
   → Notify parents ("Report forms are available")
   → Parents view/download in portal
```
Gate: report forms cannot be generated for a class with missing assessments unless explicitly marked absent/exempt/not-assessed with an authorized reason. Reports retain their assessment-scale and template versions. Parents cannot view unpublished results (D7). KNEC-imported KPSEA/KJSEA records are displayed as external official results and are excluded from school-configured classroom aggregation.

## 7. Fee Invoicing and Payment
```mermaid
sequenceDiagram
  actor B as Bursar
  participant S as System
  actor P as Parent
  B->>S: Define fee structure (grade, term, boarding/day)
  B->>S: Generate term invoices
  S->>P: Invoice notification
  alt Manual payment
    P->>B: Pays at bank/cash/M-Pesa
    B->>S: Record payment (amount, method, ref)
  else M-Pesa integration (Phase 2)
    P->>S: Pays to paybill with admission no.
    S->>S: Callback → match student → record payment
  end
  S->>S: Update ledger, balance
  S-->>P: Receipt PDF + SMS
```
Edge cases: overpayment → credit balance; unknown reference → "unallocated payments" queue; duplicate transaction code rejected.

## 8. Waiver / Bursary
```text
Bursar creates request (student, amount, reason, attachments)
   → Principal reviews → Approve / Reject (with note)
   → On approve: credit note posted to ledger
   → Parent notified; audit logged
```

## 9. Discipline Incident
```mermaid
flowchart LR
  A[Teacher reports incident] --> B[Deputy reviews]
  B --> C{Severity}
  C -- Minor --> D[Warning / detention]
  C -- Major --> E[Suspension / hearing]
  D --> F[Notify parent]
  E --> F
  F --> G[Record outcome] --> H[Resolved]
```

## 10. Boarding Allocation & Exeat
```text
Boarding Admin: select student → choose dormitory/room/bed (capacity checked) → confirm
Exeat: parent/teacher request → Boarding Admin approves → departure/return logged → missed return triggers alert
```

## 11. Parent & Learner Portal
```text
Login → select child (if several) → Overview (attendance %, latest report form, fee balance, announcements)
   ├── Report Forms (published only) → download PDF
   ├── Progress by learning area (levels, competencies, values, trend)
   ├── Attendance calendar
   ├── Fees → statement → pay instructions / receipts
   ├── Timetable
   ├── Messages with class teacher
   ├── Contact school form
   └── Homework/projects feed (learner view)
```
Learner view is age-appropriate; lower grades default to parent-only.

## 12. Online Admissions (Admissions Officer)
```mermaid
flowchart LR
  A[Parent opens Apply page] --> B[Fills form + uploads documents]
  B --> C[Receipt email/SMS with reference no.]
  C --> D[Admissions Officer reviews]
  D --> E{Decision}
  E -- Shortlist --> F[Interview/assessment scheduled]
  E -- Offer --> G[Offer letter + fee info]
  E -- Waitlist/Decline --> H[Notify applicant]
  F --> E
  G --> I[Parent accepts + pays admission fee]
  I --> J[Convert application → learner record]
  J --> K[Assign grade, stream, house, portal accounts]
```
Features: save-and-resume, capacity control per grade/stream, duplicate detection, configurable offer letter templates.

## 13. Public Website (Website Editor)
```text
Website Editor: manages content in admin area
   ├── Pages: Home, About, Academics/CBC, Admissions, News, Events, Gallery, Contact, Policies
   ├── News posts: create, schedule, publish
   ├── Events: add to public calendar
   ├── Gallery: upload albums, manage captions
   ├── Leadership: update profiles, photos
   └── Documents: upload fee structure, admission forms, policies
Public site: SEO-ready, mobile-first, fast (LCP ≤ 2.5s), accessible
Contact form: spam protection, routes to staff inbox
```

## 14. CBC Coordinator Workflow
```mermaid
flowchart TD
  A[CBC Coordinator: configure curriculum, scales, rubrics] --> B[Monitor assessment completion by class/learning area]
  B --> C{Overdue?}
  C -- Yes --> D[Send reminders to teachers]
  C -- No --> E[Run moderation samples]
  E --> F[Review level distributions]
  F --> G[Flag learners needing support]
  G --> H[Review/return teacher submissions]
  H --> I[Approve report form templates]
  I --> J[Track approval chain: Teacher → Coordinator → Deputy → Principal]
```

## 15. Term Close & Year-End Promotion
```text
Term close: lock assessments, publish report forms, post fee balances forward, archive attendance
Year-end: run promotion wizard
   → preview (Grade 10→11, 11→12, 12→Graduated; PP/Primary transitions)
   → exceptions (repeat, transfer, withdraw)
   → confirm → new year class lists created → balances carried forward → graduates archived
```
Wizard is reversible until the new year is activated.

## 16. Library Lending (summary)
Search book → issue to learner (due date) → return → overdue triggers fine and reminder.

## 17. Error and Edge Cases
| Situation | Behaviour |
|---|---|
| Teacher not assigned to class | 403, message "You are not assigned to this class" |
| Entering marks after lock | Blocked; "Request unlock" action offered |
| Student moves stream mid-term | History preserved; marks stay with the original class record |
| Parent has two children in different grades | One login, child switcher |
| Offline/flaky connection during mark entry | Drafts saved locally, retried on reconnect |
| SMS fails | Retry 3×, then flagged in message log |
