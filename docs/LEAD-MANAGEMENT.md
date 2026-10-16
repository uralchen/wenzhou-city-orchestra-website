# LEAD-MANAGEMENT.md

# Wenzhou City Orchestra

# Lead Management Architecture

Version: 1.0

---

# Purpose

This document defines how all external inquiries, applications and business opportunities are handled.

The website is not only a marketing website.

It is the entry point of:

* Orchestra
* Academy
* Concerts
* Venue
* Sponsorship
* Future Programs

All external contacts must enter a unified lead management system.

---

# Golden Rule

Never create separate databases for:

* Contact Form
* Academy Application
* Venue Inquiry
* Sponsorship Request
* Concert Registration

All external submissions must enter:

```text
Inquiry
```

---

# Lead Sources

```text
WEBSITE
ACADEMY
CONCERT
VENUE
PARTNER
```

---

# Lead Categories

```text
GENERAL

ACADEMY_ADMISSION

CONCERT

VENUE_RENTAL

MEDIA

SPONSORSHIP
```

---

# Lead Status

```text
NEW

CONTACTED

FOLLOWING

COMPLETED

ARCHIVED
```

---

# Database Model

```prisma
model Inquiry {
  id            String   @id @default(cuid())

  source        InquirySource
  category      InquiryCategory

  name          String

  phone         String?

  email         String?

  subject       String?

  message       String

  status        InquiryStatus @default(NEW)

  assignedToId  String?

  notes         String?

  createdAt     DateTime @default(now())

  updatedAt     DateTime @updatedAt
}
```

---

# Inquiry Workflow

```text
Visitor

↓

Submit Form

↓

Validation

↓

Cloudflare Turnstile

↓

Save To Prisma

↓

Audit Log

↓

Resend Email

↓

Admin Dashboard
```

---

# Admin Management

Route:

```text
/academy/admin/inquiries
```

Features:

* Search
* Filter
* Status Management
* Assignment
* Internal Notes
* Archive

---

# Permissions

Required Permission:

```text
inquiries:view

inquiries:update
```

---

# Audit Requirements

The following actions must generate audit logs:

* Create Inquiry
* Assign Inquiry
* Change Status
* Archive Inquiry

---

# Email Notifications

All inquiry submissions trigger:

```text
Resend
```

Notification recipient:

```text
CONTACT_RECEIVER
```

Configured through environment variables.

---

# Future Expansion

This architecture must support:

* Summer Camp
* Music Festival
* Masterclasses
* New Academy Programs
* Sponsorship Pipeline

without redesign.

---

# Prohibited

Never create:

ContactSubmission

AcademyApplication

VenueApplication

SponsorApplication

as independent systems.

All leads belong to Inquiry.

---

# Success Criteria

Every external contact is:

Stored

Searchable

Trackable

Auditable

Manageable

inside one unified system.
