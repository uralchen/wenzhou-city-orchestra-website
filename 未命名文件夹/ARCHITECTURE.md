# ARCHITECTURE.md

# Wenzhou City Orchestra Website Architecture

Version: 1.0

---

# 1. Overview

This project is a unified platform consisting of two independent business domains sharing one codebase.

```text
┌─────────────────────────────┐
│ Wenzhou City Orchestra      │
└─────────────┬───────────────┘
              │
     ┌────────┴────────┐
     │                 │
     ▼                 ▼

Public Website      Academy System
```

The two domains must remain logically separated.

---

# 2. Business Domains

## Domain A — Public Website

Purpose:

* Orchestra branding
* Concert promotion
* Musician presentation
* Media publication
* Public announcements
* Partner showcase

Primary users:

* Audience
* Parents
* Students
* Sponsors
* Partners
* Media

Routes:

```text
/
/about
/concerts
/musicians
/media
/partners
/contact
```

---

## Domain B — Academy System

Purpose:

* Student management
* Teacher management
* Academic administration
* Scheduling
* Grading
* Leave requests
* Student affairs
* Internal communication

Primary users:

* Students
* Teachers
* Academic Office
* Student Affairs Office
* Dean
* Administrators

Routes:

```text
/academy/*
```

---

# 3. Architectural Principle

## Core Principle

Public Website and Academy System are independent applications.

Shared codebase.

Separate business logic.

Separate layouts.

Separate permissions.

Separate data responsibilities.

---

# 4. Layered Architecture

```text
UI Layer
    ↓
Page Layer
    ↓
Service Layer
    ↓
Repository Layer
    ↓
Prisma
    ↓
Database
```

---

## UI Layer

Location:

```text
components/
components/ui/
```

Responsibilities:

* Rendering
* User interaction
* Form presentation

Must NOT:

* Query database directly
* Perform authorization logic
* Contain business rules

---

## Page Layer

Location:

```text
app/
```

Responsibilities:

* Route handling
* Data loading
* Composition

Must NOT:

* Contain large business logic
* Directly manipulate database records

---

## Service Layer

Recommended location:

```text
lib/services/
```

Responsibilities:

* Business rules
* Permission checks
* Validation
* Workflow logic

Examples:

```text
StudentService
TeacherService
CourseService
EnrollmentService
GradeService
```

All business rules should live here.

---

## Repository Layer

Recommended location:

```text
lib/repositories/
```

Responsibilities:

* Prisma access
* Query abstraction
* Database operations

Examples:

```text
StudentRepository
TeacherRepository
CourseRepository
```

Repositories should not contain business decisions.

---

# 5. Directory Architecture

## Root Structure

```text
app/
components/
data/
lib/
prisma/
types/
scripts/
```

---

## app/

Purpose:

Routing.

Nothing else.

Contains:

```text
app/page.tsx
app/about
app/concerts
app/musicians
app/academy
app/api
```

---

## components/

Reusable UI.

Examples:

```text
Navbar
Footer
AnnouncementCard
TeacherCard
ConcertCard
```

Must remain presentation-focused.

---

## data/

Static content only.

Allowed:

```text
content-map.json
events.json
musicians.json
orchestra.json
```

Not allowed:

```text
students.json
grades.json
courses.json
```

---

## lib/

Shared business logic.

Suggested structure:

```text
lib/
├── auth/
├── permissions/
├── services/
├── repositories/
├── validators/
├── utils/
```

---

# 6. Layout Architecture

## Public Layout

File:

```text
components/LayoutShell.tsx
```

Includes:

```text
Navbar
Footer
```

Applied to:

```text
everything except /academy/*
```

---

## Academy Layout

File:

```text
app/academy/layout.tsx
```

Includes:

```text
Academy Header
Academy Footer
Academy Navigation
```

Must not reuse public navigation.

---

# 7. Routing Architecture

## Public Website

```text
/
/about
/concerts
/concerts/[id]
/musicians
/musicians/[id]
/teachers
/media
/partners
/contact
```

Purpose:

Public information only.

---

## Academy

```text
/academy/*
```

Purpose:

Internal management.

---

## Student Portal

```text
/academy/student/*
```

Student-only functionality.

---

## Teacher Portal

```text
/academy/teacher/*
```

Teacher-only functionality.

---

## Academic Administration

```text
/academy/admin/*
```

Administration-only functionality.

---

## Student Affairs

```text
/academy/student-affairs/*
```

Student affairs workflows.

---

# 8. API Architecture

## API Separation

All APIs must follow business boundaries.

```text
/api/auth
/api/content-map
/api/student
/api/teacher
/api/admin
/api/student-affairs
```

Do not mix responsibilities.

---

## Example

Correct:

```text
/api/student/grades
/api/teacher/grades
/api/admin/grades
```

Incorrect:

```text
/api/grades
```

Because permission boundaries become unclear.

---

# 9. Authentication Architecture

Provider:

```text
NextAuth
```

Method:

```text
Credentials
```

Login:

```text
/academy/login
```

---

## Authentication Flow

```text
User Login
    ↓
NextAuth Session
    ↓
Role Resolution
    ↓
Permission Resolution
    ↓
Page Access
```

---

# 10. Authorization Architecture

Authorization is NOT authentication.

Must check:

```text
session
role
permission
ownership
```

Every sensitive endpoint must verify all four.

---

# 11. Ownership Rules

## Student

Can access:

```text
own profile
own grades
own timetable
own enrollments
```

Cannot access:

```text
other students
```

---

## Teacher

Can access:

```text
assigned courses
assigned students
own timetable
```

Cannot access:

```text
other teachers' courses
```

---

## Academic Office

Can access:

```text
all courses
all schedules
all grades
```

---

## Student Affairs

Can access:

```text
leave requests
rewards
disciplinary records
```

---

# 12. Content Management Architecture

Source:

```text
content-map.json
```

Purpose:

Website content.

Examples:

```text
homepage banners
navigation
about page
partner information
```

Not intended for:

```text
academic records
permissions
grades
courses
```

---

# 13. Audit Architecture

Every critical modification must generate AuditLog.

Examples:

```text
grade changes
student edits
teacher edits
course assignment
permission changes
```

Stored fields:

```text
actorId
resourceType
resourceId
action
oldValue
newValue
createdAt
```

---

# 14. Database Architecture

Current:

```text
SQLite
```

Future:

```text
PostgreSQL
```

Design rules:

* Keep Prisma portable.
* Avoid SQLite-specific hacks.
* Prefer Prisma APIs over raw SQL.

---

# 15. Component Architecture

Before creating a new component:

1. Search existing components.
2. Reuse existing UI.
3. Extend existing patterns.
4. Create new component only if necessary.

---

# 16. Server vs Client Components

Default:

```text
Server Components
```

Use Client Components only when needed.

Examples:

```text
forms
dialogs
interactive tables
drag-and-drop
```

Everything else should remain server-rendered.

---

# 17. Future Expansion

Planned architecture supports:

```text
PostgreSQL
Redis
Object Storage
Email Service
SMS Service
Push Notifications
Multi-campus support
Multi-academy support
```

No major architectural changes should be required.

---

# 18. Golden Rule

Before implementing anything, determine:

```text
1. Which domain?
2. Which data source?
3. Which role?
4. Which permissions?
5. Which ownership rules?
```

Only then start coding.

---

# Architecture Summary

Public Website = Branding and Promotion

Academy System = Teaching and Administration

Static Content = JSON

Business Data = Database

Authorization = Server Enforced

Audit Logs = Required

Boundaries = Mandatory
