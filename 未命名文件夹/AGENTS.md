# AGENTS.md

# Wenzhou City Orchestra Website — Cursor Agent Rules

## PROJECT IDENTITY

This project is NOT a generic website.

It is a dual-domain platform consisting of:

### Domain A — Public Orchestra Website

Purpose:

* Orchestra branding
* Concert promotion
* Musician profiles
* Media gallery
* Partners
* Public information

Primary routes:

```text
/
about
concerts
musicians
partners
media
contact
```

---

### Domain B — Orchestra Academy Management System

Purpose:

* Student management
* Teacher management
* Course management
* Scheduling
* Grades
* Leave requests
* Rewards and disciplinary records
* RBAC permission control

Primary routes:

```text
/academy/*
```

---

# CORE PRINCIPLE

The public website and academy system are two separate products sharing one codebase.

They MUST remain logically separated.

Never mix public branding logic with academy management logic.

---

# SYSTEM BOUNDARIES

## Public Website

Includes:

```text
/
/about
/concerts
/musicians
/teachers
/partners
/media
/contact
/orchestra
/announcements
/notifications
/privacy
/terms
```

Responsibilities:

* Display information
* Promote concerts
* Present orchestra members
* Present academy publicly
* Display partners
* Display media

Must NOT contain:

* Student management
* Teacher grading
* Course enrollment
* Internal administration
* Academic workflows

---

## Academy System

Includes:

```text
/academy/*
```

Responsibilities:

* Teaching management
* Academic administration
* Student affairs
* Authentication
* Authorization
* Scheduling
* Grades
* Internal notifications

Must NOT contain:

* Orchestra branding features
* Public marketing logic
* Homepage marketing sections

---

# LAYOUT RULES

## Public Layout

Source:

```text
components/LayoutShell.tsx
```

Must include:

* Main Navbar
* Main Footer

Applies to:

```text
everything except /academy/*
```

---

## Academy Layout

Source:

```text
app/academy/layout.tsx
```

Must include:

* Academy header
* Academy footer
* Academy navigation

Must NOT include:

* Public Navbar
* Public Footer

Applies to:

```text
all /academy/*
```

---

# DATA RULES

## Static Content

Location:

```text
data/
content-map.json
events.json
musicians.json
orchestra.json
```

Use for:

* Homepage content
* About page
* Orchestra information
* Public announcements
* Marketing copy

Never use for:

* Students
* Teachers
* Courses
* Grades
* Timetables
* Leave requests
* Permissions

---

## Business Data

Source:

```text
Prisma
SQLite
```

Use for:

* User accounts
* Students
* Teachers
* Courses
* Enrollment
* Timetables
* Grades
* Notifications
* Leave requests
* Audit logs

Business data MUST NOT be stored in JSON.

---

# AUTHENTICATION RULES

Authentication provider:

```text
NextAuth Credentials
```

Login page:

```text
/academy/login
```

Rules:

* /login MUST redirect to /academy/login
* Protected routes require authentication
* Role-based routing required
* Session validation required

---

# AUTHORIZATION RULES

Permission checks are required in:

* Server Components
* Route Handlers
* API Endpoints
* Server Actions

Never rely solely on:

* Middleware
* Hidden buttons
* Frontend checks

Every sensitive action MUST verify:

```text
1. Session
2. Role
3. Permission
4. Resource ownership
```

---

# ROLE DEFINITIONS

## dean

Level: 100

Responsibilities:

* Academy governance
* Global oversight

---

## devops

Level: 95

Responsibilities:

* System maintenance
* Content management
* Full access

---

## academic_office

Level: 80

Responsibilities:

* Courses
* Timetables
* Grades
* Enrollment

---

## academic_assistant

Level: 60

Responsibilities:

* Academic assistance

---

## teacher

Level: 40

Responsibilities:

* Teaching
* Grading
* Student monitoring

Must only access assigned courses.

---

## student

Level: 20

Responsibilities:

* View own courses
* View own timetable
* View own grades

Must never access other students' data.

---

## admin

Administrative role.

Limited to assigned permissions.

---

## student_affairs

Responsibilities:

* Leave requests
* Rewards
* Discipline
* Student records

---

# ROUTING RULES

## Student Portal

Allowed:

```text
/academy/student/*
```

Do not place student functionality elsewhere.

---

## Teacher Portal

Allowed:

```text
/academy/teacher/*
```

Teacher functionality belongs only here.

---

## Academic Administration

Allowed:

```text
/academy/admin/*
```

Administrative functionality belongs only here.

---

## Student Affairs

Allowed:

```text
/academy/student-affairs/*
```

Student affairs functionality belongs only here.

---

# LEGACY ROUTES

Legacy routes:

```text
/student
/students
/teacher
/admin
```

Rules:

* Do not build new features here.
* Redirect to academy routes.
* Gradually deprecate.

Target:

```text
/academy/student
/academy/teacher
/academy/admin
/academy/student-affairs
```

---

# API RULES

API groups:

```text
/api/auth
/api/content-map
/api/student
/api/teacher
/api/admin
/api/student-affairs
```

Rules:

* Keep responsibilities isolated.
* Do not mix domains.
* Validate permissions on every write operation.

---

# AUDIT LOG RULES

Any action that modifies:

* Grades
* Students
* Teachers
* Courses
* Timetables
* Permissions
* Leave requests
* Rewards
* Content configuration

SHOULD create an AuditLog entry.

AuditLog should capture:

```text
actor
timestamp
action
resource
oldValue
newValue
```

---

# COMPONENT RULES

Before creating a new component:

1. Search existing components.
2. Reuse existing UI.
3. Prefer composition.
4. Avoid duplicate implementations.

Do not create:

* Another Button
* Another Modal
* Another Table

if an existing one already exists.

---

# DATABASE RULES

Current database:

```text
SQLite
```

Future migration target:

```text
PostgreSQL
```

Requirements:

* Keep Prisma schemas portable.
* Avoid SQLite-specific logic.
* Avoid raw SQL whenever possible.

---

# CONTENT MANAGEMENT RULES

content-map controls:

* Homepage content
* Navigation content
* Public copy
* Public configuration

content-map MUST NOT control:

* Academic records
* Course enrollment
* Grades
* Timetables
* User permissions

---

# DEVELOPMENT PRIORITIES

When implementing a feature:

Step 1

Determine domain:

```text
Public Website
or
Academy System
```

Step 2

Determine data source:

```text
JSON
or
Prisma
```

Step 3

Determine permission requirements.

Step 4

Implement backend.

Step 5

Implement frontend.

Step 6

Add audit logging if needed.

---

# UI PHILOSOPHY

## Public Website

Design goals:

* Professional
* International
* Orchestra-focused
* Elegant
* Minimal

Think:

* Berlin Philharmonic
* London Symphony Orchestra
* Singapore Symphony Orchestra

---

## Academy System

Design goals:

* Efficient
* Clear
* Administrative
* Data-focused

Think:

* University management systems
* Conservatory administration systems

Do not over-design.

---

# DO NOT

Never:

* Mix academy data into public pages
* Store academic records in JSON
* Trust frontend permissions
* Create duplicate route structures
* Add new legacy routes
* Bypass RBAC
* Skip audit logging for critical actions
* Mix orchestra branding logic into academy workflows

---

# ALWAYS

Always:

* Respect domain boundaries
* Validate permissions server-side
* Reuse existing components
* Keep data ownership clear
* Prefer maintainability over quick hacks
* Follow existing architecture before introducing new patterns

---

# SINGLE SENTENCE SUMMARY

Public Website = Branding and Promotion.

Academy System = Teaching and Administration.

Static Content = JSON.

Business Data = Prisma.

Permissions = Server-Enforced.

Audit Logs = Required for Critical Operations.
