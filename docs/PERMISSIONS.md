# Permissions

## 1. Overview

The system uses Role-Based Access Control (RBAC).

Each permission follows:

```text
resource.action
```

Permission keys are case-sensitive. The API must use keys defined in this document; do not invent aliases such as `manage` when a route is intended to require `create`, `update`, `approve`, or `publish`. Where the API specifies multiple keys (for example `students.view/update`), each action is checked independently. Scope is enforced in addition to the key.

Examples:

```text
students.view
students.create
students.update
students.delete

marks.view
marks.create
marks.update
marks.delete
```

---

# 2. Permission Actions

The standard actions are:

- `view`
- `create`
- `update`
- `delete`
- `export`
- `approve`
- `publish`

---

# 3. Student Permissions

```text
students.view
students.create
students.update
students.delete
students.export
students.approve
students.transfer
```

---

# 4. Academic Permissions

```text
academic.view
academic.create
academic.update
academic.delete
academic.manage

classes.view
classes.create
classes.update
classes.delete

subjects.view
subjects.create
subjects.update
subjects.delete

pathways.view
pathways.create
pathways.update
pathways.delete
```

---

# 5. Attendance Permissions

```text
attendance.view
attendance.create
attendance.update
attendance.export
```

Teachers can create attendance only for assigned classes.

---

# 6. Assessment Permissions

```text
assessments.view
assessments.create
assessments.update
assessments.delete
assessments.lock
assessments.unlock
assessments.record

marks.view
marks.create
marks.update
marks.export
marks.lock
marks.unlock
marks.enter

results.view
results.publish
results.export

competency.rate
values.rate

remarks.class
remarks.principal

progress.read

reportform.generate
reportform.approve
reportform.publish
reportform.view
```

---

# 7. Curriculum Permissions

```text
curriculum.manage
scales.manage
assessment.review
assessment.moderate
rubrics.manage
```

---

# 8. Finance Permissions

```text
fees.view
fees.create
fees.update
fees.delete
fees.approve
fees.manage
fees.structure.manage
fees.invoice
fees.read
fees.payment.record
fees.payment.reverse
fees.waiver.request
fees.waiver.approve
fees.report

payments.view
payments.create
payments.update

receipts.view
receipts.create
receipts.export

finance_reports.view
finance_reports.export
financial_reports.view
financial_reports.export
```

---

# 9. Communication Permissions

```text
announcements.view
announcements.create
announcements.update
announcements.delete
announcements.publish

messages.view
messages.create

notifications.view
notifications.send
```

---

# 10. Library Permissions

```text
books.view
books.create
books.update
books.delete

loans.view
loans.create
loans.update

fines.view
fines.create
fines.update
```

---

# 11. Boarding Permissions

```text
dormitories.view
dormitories.create
dormitories.update
dormitories.delete

rooms.view
rooms.create
rooms.update

beds.view
beds.create
beds.update

boarding_attendance.view
boarding_attendance.create
boarding_attendance.update
```

---

# 12. Medical Permissions

```text
medical.view
medical.create
medical.update
medical.export
```

Medical permissions should be restricted to authorized medical personnel and designated administrators.

---

# 13. Discipline Permissions

```text
discipline.view
discipline.create
discipline.update
discipline.delete
discipline.export
```

---

# 14. Transport Permissions

```text
vehicles.view
vehicles.create
vehicles.update
vehicles.delete

drivers.view
drivers.create
drivers.update

routes.view
routes.create
routes.update
routes.delete
```

---

# 15. Inventory Permissions

```text
inventory.view
inventory.create
inventory.update
inventory.delete
inventory.export
```

---

# 16. Website & Admissions Permissions

```text
website.manage
website.publish

applications.view
applications.manage
applications.decide
applications.convert

contact_messages.read
contact_messages.reply
```

---

# 17. Expense & Budget Permissions

```text
expenses.view
expenses.create
expenses.update
expenses.delete
expenses.approve

budgets.view
budgets.create
budgets.update
budgets.delete
budgets.approve

petty_cash.view
petty_cash.create
petty_cash.update

financial_reports.view
financial_reports.export
```

---

# 18. System Permissions

```text
users.view
users.create
users.update
users.delete

roles.view
roles.create
roles.update
roles.delete

permissions.view
permissions.update

settings.view
settings.update

audit_logs.view
```

---

# 19. Scope

Permissions should support scopes.

Examples:

```text
ALL
SCHOOL
DEPARTMENT
CLASS
SUBJECT
SELF
CHILDREN
```

Example:

```text
Teacher
marks.create
scope = ASSIGNED_SUBJECTS
```

Parent:

```text
results.view
scope = OWN_CHILDREN
```

Student:

```text
results.view
scope = SELF
```

This prevents users from accessing unrelated records.

---

## API Route Permission Keys

These keys are also referenced by `API-SPECIFICATION.md` and must remain byte-for-byte identical there:

```text
applications.create
assessments.manage
assignments.grade
assignments.submit
discipline.notify_parent
discipline.parent_notify
documents.create
library.loan
library.manage
library.read
payments.manage
timetable.manage
timetable.read
roles.manage
guardians.manage
staff.view/create/update/delete
documents.read/view/create/update/delete
assignments.view/create/update/delete/submit/grade
academic.manage
timetable.manage/read
calendar.manage
announcements.create/update/publish
messages.send
notifications.manage
audit.read
backups.manage
boarding.manage
boarding.attendance
houses.view/manage
discipline.view/create/update/notify_parent
medical.manage
medical.breakglass
library.manage/loan/read
transport.manage
inventory.manage
expenses.manage
budgets.manage
petty_cash.create
applications.create/view/manage
```

The shorthand `/` in this inventory denotes separate complete permission keys (for example, `staff.view` and `staff.create`), not a wildcard. Public endpoints explicitly marked `public` do not require an authenticated permission. Staff inbox, CMS, and application administration endpoints remain authenticated.

---

# 20. Permission Enforcement

Permissions must be enforced at:

1. Frontend
2. Backend/API
3. Database/data-access layer where appropriate

Frontend hiding alone is not security.

The backend must always validate authorization.
