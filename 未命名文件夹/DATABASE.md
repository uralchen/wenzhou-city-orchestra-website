# DATABASE.md

# Wenzhou City Orchestra Website Database Architecture

Version: 1.0

---

# 1. Purpose

This document defines the database architecture, entity responsibilities, relationships, and modeling rules for the Wenzhou City Orchestra Website and Orchestra Academy System.

The database must support:

* Public website content
* Academy operations
* Authentication
* Authorization
* Academic administration
* Student affairs
* Auditing
* Future expansion

---

# 2. Core Design Principles

## Principle 1 — One Model, One Responsibility

Each model should represent a single business concept.

Good:

```text id="f1k4ma"
Student
Teacher
Course
Enrollment
```

Bad:

```text id="zoh07g"
Person
Record
ManagementData
```

---

## Principle 2 — Authentication ≠ Business Identity

User accounts must be separated from business entities.

Correct:

```text id="6ksjlp"
User
 ├── Student
 ├── Teacher
 └── Staff
```

Reason:

A person may change roles during their lifecycle.

---

## Principle 3 — Roles Are Permissions

Roles should control access.

Roles should NOT contain business data.

---

## Principle 4 — Everything Important Is Auditable

Critical changes must be traceable.

Never create business records that cannot be audited.

---

# 3. Entity Overview

```text id="vphk4x"
User
Role
Permission
RolePermission

Student
Teacher

Course
Enrollment

Timetable
StudentSchedule

Grade
GradeApproval

Notification

LeaveRequest
RewardRecord

Application
Subscription

AuditLog
```

---

# 4. Authentication Models

## User

Purpose:

System login account.

Contains:

```text id="6ep0v4"
id
username
passwordHash
email
phone
status
createdAt
updatedAt
```

Does NOT contain:

```text id="tn2rt7"
course data
grade data
student profile
teacher profile
```

Relationships:

```text id="hj11m9"
User
 ├── Roles
 ├── Student?
 └── Teacher?
```

---

## Role

Purpose:

Access control.

Fields:

```text id="fngv1g"
id
code
name
level
description
```

Examples:

```text id="c22m8h"
student
teacher
academic_office
student_affairs
dean
devops
```

---

## Permission

Purpose:

Fine-grained permissions.

Examples:

```text id="gl4rsv"
grades:approve
users:manage
courses:assign
notices:publish
```

---

## RolePermission

Join table.

Purpose:

Connect roles and permissions.

Relationship:

```text id="7m2q3o"
Role
 ↕
RolePermission
 ↕
Permission
```

---

# 5. Student Domain

## Student

Purpose:

Student profile.

Fields:

```text id="naxu1o"
id
studentNumber
name
gender
birthDate

major
instrument

admissionDate
graduationDate

status

userId
```

Examples:

```text id="gn3afh"
Violin
Viola
Cello
Oboe
Horn
Percussion
```

Status:

```text id="t8vs0v"
ACTIVE
SUSPENDED
GRADUATED
WITHDRAWN
```

---

## StudentContact

Optional.

Purpose:

Contact information.

Fields:

```text id="szk5i9"
studentId
phone
email
address
guardianName
guardianPhone
```

Separated to avoid cluttering Student.

---

# 6. Teacher Domain

## Teacher

Purpose:

Teacher profile.

Fields:

```text id="mh7hrj"
id
teacherNumber
name

instrument
title

hireDate

status

userId
```

Examples:

```text id="trgrra"
Professor
Associate Professor
Lecturer
Artist Faculty
```

---

## TeacherQualification

Optional.

Purpose:

Store educational and professional background.

Fields:

```text id="v9hvab"
teacherId
institution
degree
specialization
```

---

# 7. Academic Domain

## Course

Purpose:

A teachable unit.

Fields:

```text id="r3lxy4"
id
code
title

description

credits

teacherId

status
```

Status:

```text id="0zt8uq"
DRAFT
OPEN
CLOSED
ARCHIVED
```

---

## Enrollment

Purpose:

Student-course relationship.

Fields:

```text id="r0x5km"
id
studentId
courseId

enrollmentDate

status
```

Status:

```text id="8tpr8k"
ENROLLED
DROPPED
COMPLETED
```

---

# 8. Scheduling Domain

## Timetable

Purpose:

Course schedule.

Fields:

```text id="0l2tzk"
id
courseId

weekday

startTime
endTime

room
```

Example:

```text id="0xl7fa"
Tuesday
09:00
11:00
Room A301
```

---

## StudentSchedule

Purpose:

Optimized student schedule view.

May be generated automatically.

Contains:

```text id="s8c6d7"
studentId
courseId
timetableId
```

---

# 9. Grading Domain

## Grade

Purpose:

Store student performance.

Fields:

```text id="fdl7po"
id

studentId
courseId

score

comment

teacherId

submittedAt
```

---

## GradeApproval

Purpose:

Approval workflow.

Fields:

```text id="gz9x26"
gradeId

approvedBy

approvedAt

status
```

Status:

```text id="i3j9lr"
PENDING
APPROVED
REJECTED
```

---

# 10. Notification Domain

## Notification

Purpose:

System notifications.

Fields:

```text id="v60q2d"
id
title
content

targetRole

publishedAt
```

Examples:

```text id="mz92fc"
Students
Teachers
Academic Office
All Users
```

---

## NotificationRead

Purpose:

Track reads.

Fields:

```text id="r2n4wg"
notificationId
userId
readAt
```

---

# 11. Student Affairs Domain

## LeaveRequest

Purpose:

Student leave workflow.

Fields:

```text id="3nghqe"
id

studentId

reason

startDate
endDate

status
```

Status:

```text id="7p9vyr"
PENDING
APPROVED
REJECTED
```

---

## RewardRecord

Purpose:

Rewards and disciplinary records.

Fields:

```text id="ebh54m"
id

studentId

type

title

description

recordDate
```

Types:

```text id="prp3u6"
REWARD
DISCIPLINE
```

---

# 12. Application Domain

## Application

Purpose:

Academy admissions application.

Fields:

```text id="1s62nd"
id

name
phone
email

instrument

message

status
```

Status:

```text id="w2vzn8"
PENDING
REVIEWING
ACCEPTED
REJECTED
```

---

# 13. Subscription Domain

## Subscription

Purpose:

Newsletter subscriptions.

Fields:

```text id="m1n2kh"
id
email
createdAt
```

Used by public website.

---

# 14. Audit Domain

## AuditLog

Purpose:

Track critical actions.

Fields:

```text id="6fr9m4"
id

actorId

resourceType
resourceId

action

oldValue
newValue

createdAt
```

Examples:

```text id="1v0r7s"
GRADE_UPDATED
COURSE_ASSIGNED
STUDENT_CREATED
ROLE_CHANGED
```

---

# 15. Relationship Diagram

```text id="jlwm5y"
User
 │
 ├──── Role
 │
 ├──── Student
 │
 └──── Teacher


Teacher
 │
 └──── Course

Student
 │
 └──── Enrollment
          │
          ▼
       Course
          │
          ▼
      Timetable

Student
 │
 ├──── Grade
 │
 ├──── LeaveRequest
 │
 └──── RewardRecord
```

---

# 16. Soft Delete Policy

Critical records should not be physically deleted.

Recommended fields:

```text id="7jovvc"
deletedAt
deletedBy
```

Use soft delete for:

```text id="xpgqgj"
Student
Teacher
Course
Grade
```

Avoid data loss.

---

# 17. Timestamps

Every major model should include:

```text id="q5a2xk"
createdAt
updatedAt
```

Recommended:

```text id="f4f59z"
createdBy
updatedBy
```

For traceability.

---

# 18. Future Expansion

The schema should support:

```text id="hr7ul8"
Multiple campuses

Multiple academies

Exchange programs

Performance assessment

Jury examinations

Attendance tracking

Online learning

Scholarships
```

Without major redesign.

---

# 19. What NOT To Do

Never:

* Store grades in JSON
* Store permissions in frontend code
* Use role names as business logic
* Duplicate student data across tables
* Hardcode teacher assignments
* Delete audit records

---

# 20. Golden Rule

A model should answer one question only:

```text id="4ecmrh"
Who is this?

What can they access?

What are they enrolled in?

What did they achieve?

What action happened?
```

If a model answers multiple unrelated questions, it should probably be split.

---

# Database Summary

Authentication = User

Authorization = Role + Permission

Identity = Student / Teacher

Learning = Course + Enrollment

Scheduling = Timetable

Assessment = Grade

Student Affairs = LeaveRequest + RewardRecord

Communication = Notification

Auditing = AuditLog

Everything important must be traceable.
