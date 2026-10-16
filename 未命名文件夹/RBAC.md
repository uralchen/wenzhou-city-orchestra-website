# RBAC.md

# Wenzhou City Orchestra Academy

# Role-Based Access Control (RBAC)

Version: 1.0

---

# 1. Purpose

This document defines the authorization architecture for the Wenzhou City Orchestra Academy System.

The goal is to ensure:

* Clear permission boundaries
* Least privilege access
* Traceable operations
* Scalable management
* Future expansion

Authentication determines **who the user is**.

Authorization determines **what the user can do**.

---

# 2. Authorization Layers

The system uses four authorization layers.

Every protected action must pass all applicable layers.

```text id="z21xpa"
Layer 1
Authentication

↓

Layer 2
Role

↓

Layer 3
Permission

↓

Layer 4
Resource Ownership
```

---

# 3. Layer 1 — Authentication

Requirement:

```text id="i7m9sr"
Valid Session
```

Without a valid session:

* Access denied
* Redirect to login
* API returns 401

---

# 4. Layer 2 — Role

Purpose:

Define broad responsibilities.

Roles are organizational.

Roles are NOT permissions.

Examples:

```text id="1v5w1w"
student
teacher
academic_office
student_affairs
dean
devops
```

---

# 5. Layer 3 — Permission

Purpose:

Define specific actions.

Examples:

```text id="mbi8x2"
grades:view
grades:submit
grades:approve

students:view
students:create
students:update

courses:view
courses:assign
courses:modify

permissions:manage

content:manage
```

Permissions are assigned through roles.

---

# 6. Layer 4 — Ownership

Purpose:

Prevent access to unrelated records.

Example:

A teacher has:

```text id="z0z0zu"
grades:view
```

This does NOT mean:

```text id="73ikru"
can view all grades
```

It only means:

```text id="jlwmzv"
can view grades
within assigned courses
```

Ownership checks are mandatory.

---

# 7. Role Hierarchy

```text id="v18oj9"
Dean
  │
  ├── DevOps
  │
  ├── Academic Office
  │
  ├── Academic Assistant
  │
  ├── Student Affairs
  │
  ├── Teacher
  │
  └── Student
```

Hierarchy is informational.

Do NOT automatically inherit permissions from hierarchy.

Permissions must be explicit.

---

# 8. Role Definitions

---

## student

Purpose:

Academy student.

Responsibilities:

```text id="vq3evd"
View own profile
View own timetable
View own courses
View own grades
Submit leave requests
```

Must NOT:

```text id="yw9vxk"
View other students
Modify grades
Manage courses
Manage permissions
```

---

## teacher

Purpose:

Course instructor.

Responsibilities:

```text id="3q6x2z"
View assigned students
View assigned courses
Submit grades
View timetable
```

Must NOT:

```text id="sl11vj"
Approve grades
Modify system permissions
View unrelated courses
```

---

## academic_assistant

Purpose:

Assist academic office.

Responsibilities:

```text id="uzn3d8"
Manage schedules
Assist enrollment
Publish notices
```

Must NOT:

```text id="jlwmu7"
Manage permissions
Modify audit logs
```

---

## academic_office

Purpose:

Academic administration.

Responsibilities:

```text id="pbn0z3"
Course management
Enrollment management
Grade approval
Schedule management
Academic notices
```

May access academy-wide academic records.

---

## student_affairs

Purpose:

Student affairs management.

Responsibilities:

```text id="mjskl4"
Leave approvals
Rewards
Discipline records
Student affairs notices
```

Must NOT:

```text id="t2dnwc"
Approve grades
Manage permissions
```

---

## dean

Purpose:

Academy leadership.

Responsibilities:

```text id="k5r4hp"
Full academic oversight
Permission approval
Strategic management
```

Has broad visibility.

Still subject to audit logging.

---

## devops

Purpose:

System maintenance.

Responsibilities:

```text id="xg4eqr"
Infrastructure
System configuration
Content management
Technical maintenance
```

Must not bypass auditing.

---

## admin

Purpose:

General administration.

Access determined by assigned permissions.

Not automatically equivalent to dean.

---

# 9. Permission Naming Standard

All permissions must follow:

```text id="3mqv1n"
resource:action
```

Examples:

```text id="y6pznq"
students:view
students:create
students:update
students:delete

teachers:view
teachers:update

courses:view
courses:assign

grades:view
grades:submit
grades:approve

permissions:manage

audits:view
```

Never use:

```text id="rqklyf"
manageEverything
allAccess
fullControl
```

Permissions must be specific.

---

# 10. Permission Categories

---

## Student Management

```text id="m5v23r"
students:view
students:create
students:update
students:archive
```

---

## Teacher Management

```text id="7qljbi"
teachers:view
teachers:create
teachers:update
teachers:archive
```

---

## Course Management

```text id="r9y7ew"
courses:view
courses:create
courses:update
courses:assign
courses:archive
```

---

## Enrollment

```text id="7w1y9g"
enrollment:view
enrollment:open
enrollment:close
enrollment:manage
```

---

## Scheduling

```text id="8q8zkh"
schedule:view
schedule:create
schedule:update
schedule:publish
```

---

## Grades

```text id="zyx5r1"
grades:view
grades:submit
grades:approve
grades:reopen
```

---

## Notices

```text id="9z0zj3"
notices:view
notices:create
notices:publish
```

---

## Content Management

```text id="e8x6oj"
content:view
content:update
content:publish
```

---

## Auditing

```text id="1xg4on"
audits:view
audits:export
```

---

## Permissions

```text id="m1vyr3"
permissions:view
permissions:manage
```

---

# 11. Ownership Rules

Ownership checks are required.

---

## Student Ownership

Student may access:

```text id="2m2yt9"
own profile
own grades
own timetable
own enrollments
```

Student may not access:

```text id="q7fxa5"
other students
```

---

## Teacher Ownership

Teacher may access:

```text id="p2rmj5"
assigned courses
assigned students
assigned grades
```

Teacher may not access:

```text id="xv3f5o"
other teachers' courses
```

---

## Academic Office Ownership

May access:

```text id="i2k61g"
all academic records
```

---

## Student Affairs Ownership

May access:

```text id="7e1xeg"
all leave requests
all disciplinary records
all reward records
```

---

# 12. Route Protection Rules

---

## Public Pages

No login required.

Examples:

```text id="s0xytf"
/
/about
/concerts
/media
```

---

## Academy Public Pages

No login required.

Examples:

```text id="9c5n4k"
/academy
/academy/about
/academy/contact
/academy/apply
```

---

## Student Routes

Required:

```text id="jvnktt"
Authenticated
Role = student
```

Examples:

```text id="dbj4bo"
/academy/student/*
```

---

## Teacher Routes

Required:

```text id="2b2ud5"
Authenticated
Role = teacher
```

Examples:

```text id="zvbywa"
/academy/teacher/*
```

---

## Admin Routes

Required:

```text id="uzs3gk"
Authenticated
Permission check
```

Examples:

```text id="k5x3du"
/academy/admin/*
```

---

# 13. API Protection Rules

Never trust frontend state.

Every API must verify:

```text id="5ypsm9"
session
role
permission
ownership
```

Example:

```text id="v7r2u2"
POST /api/admin/grades/approve
```

Required:

```text id="1n8qqd"
grades:approve
```

Without permission:

```text id="2m41z0"
403 Forbidden
```

---

# 14. UI Permission Rules

UI permissions are convenience only.

Examples:

```text id="w0imtk"
Hide buttons
Hide menu items
Hide tabs
```

These do NOT replace backend checks.

Backend is always authoritative.

---

# 15. Audit Requirements

The following actions MUST generate AuditLog:

```text id="3c7m3e"
Grade approval
Grade modification
Student creation
Teacher creation
Course assignment
Permission changes
Notice publication
Content publication
```

Audit logging is mandatory.

---

# 16. Permission Evaluation Order

Always evaluate in this order:

```text id="d1j9y3"
1 Authentication

2 Role

3 Permission

4 Ownership
```

Fail fast.

---

# 17. Middleware Responsibilities

Middleware may:

```text id="sv6l9u"
Check login
Check role
Redirect
```

Middleware may NOT:

```text id="jsu1yt"
Replace API authorization
Replace ownership validation
```

---

# 18. Server Action Rules

Every Server Action must:

```text id="9gk4hb"
Check session
Check permission
Check ownership
Create audit log if needed
```

Never trust client-submitted role values.

---

# 19. Future Expansion

RBAC design must support:

```text id="4mjlwm"
Multiple campuses
Multiple academies
Department heads
Program directors
Guest teachers
External reviewers
```

without redesign.

---

# 20. Golden Rules

Rule 1

Roles define responsibilities.

Permissions define actions.

Ownership defines scope.

---

Rule 2

Never grant access because a page is hidden.

Grant access only after backend verification.

---

Rule 3

Every critical operation must be auditable.

---

Rule 4

Least privilege wins.

Always grant the minimum access required.

---

# RBAC Summary

Authentication answers:

```text id="snhj4q"
Who are you?
```

Role answers:

```text id="r2z2gq"
What is your responsibility?
```

Permission answers:

```text id="tx9m4o"
What actions may you perform?
```

Ownership answers:

```text id="cv4r9h"
Which records may you access?
```

All four must pass before access is granted.
