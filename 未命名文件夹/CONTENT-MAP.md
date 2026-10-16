# CONTENT-MAP.md

# Wenzhou City Orchestra Website

# Content Management Architecture

Version: 1.0

---

# 1. Purpose

This document defines how content should be managed in the Wenzhou City Orchestra Website.

The project uses:

```text id="cm001"
data/content-map.json
```

as a lightweight CMS (Content Management System).

The goal is to:

* Allow non-technical content updates
* Avoid hardcoded marketing content
* Keep business data out of JSON
* Maintain long-term maintainability

---

# 2. Core Principle

## Content ≠ Business Data

The most important rule:

```text id="cm002"
content-map is for content

Prisma is for business data
```

Never confuse the two.

---

# 3. What Belongs in content-map

Content that is:

* Public
* Display-oriented
* Marketing-oriented
* Low-risk
* Non-transactional

belongs in content-map.

---

# 4. Allowed Content Categories

---

## Homepage Content

Allowed:

```text id="cm003"
Hero title
Hero subtitle
Hero buttons

Feature cards

Homepage introduction

Homepage statistics

Homepage promotional text
```

Example:

```json
{
  "homepage": {
    "heroTitle": "Wenzhou City Symphony Orchestra",
    "heroSubtitle": "Music Connecting Cities"
  }
}
```

---

## Homepage Announcements

Allowed:

```text id="cm004"
welcome messages
public notices
season introductions
marketing copy
```

Not allowed:

```text id="cm005"
student notifications
internal notices
teacher notices
```

---

## Navigation

Allowed:

```text id="cm006"
menu labels
menu ordering
navigation groups
footer links
```

Example:

```json
{
  "navigation": {
    "main": [
      "About",
      "Concerts",
      "Musicians",
      "Academy"
    ]
  }
}
```

---

## Orchestra Information

Allowed:

```text id="cm007"
mission
vision
history
introduction
organization description
```

Example:

```json
{
  "orchestra": {
    "mission": "...",
    "vision": "..."
  }
}
```

---

## Academy Introduction

Allowed:

```text id="cm008"
academy introduction
academy mission
academy overview
academy promotional copy
```

Not allowed:

```text id="cm009"
student records
teacher records
courses
grades
```

---

## Partner Information

Allowed:

```text id="cm010"
partner logos
partner descriptions
partner links
```

Example:

```json
{
  "partners": [
    {
      "name": "...",
      "website": "..."
    }
  ]
}
```

---

## Contact Information

Allowed:

```text id="cm011"
phone numbers
emails
office locations
social media links
```

---

## Public Media Content

Allowed:

```text id="cm012"
featured videos
featured photos
media categories
```

---

## SEO Metadata

Allowed:

```text id="cm013"
meta title
meta description
keywords
open graph content
```

---

# 5. What MUST NOT Go Into content-map

---

## Student Data

Never store:

```text id="cm014"
student names
student IDs
student grades
student schedules
student profiles
```

Reason:

Business data.

Must live in database.

---

## Teacher Data

Never store:

```text id="cm015"
teacher accounts
teacher assignments
teacher permissions
```

Must live in database.

---

## Course Data

Never store:

```text id="cm016"
course records
course enrollment
course schedules
```

Must live in database.

---

## Grade Data

Never store:

```text id="cm017"
grades
evaluations
approvals
academic records
```

Must live in database.

---

## Permission Data

Never store:

```text id="cm018"
roles
permissions
RBAC configuration
```

Must live in database or source code.

---

## Workflow State

Never store:

```text id="cm019"
application status
leave status
approval status
enrollment state
```

Must live in database.

---

# 6. Content Ownership

## Public Website Team

May edit:

```text id="cm020"
homepage
about page
orchestra introduction
media descriptions
partner information
```

---

## Academy Team

May edit:

```text id="cm021"
academy introduction
academy public content
admissions copy
teacher showcase content
```

---

## System Administrators

May edit:

```text id="cm022"
navigation
global settings
footer content
```

---

# 7. Recommended Content Structure

Recommended top-level structure:

```json
{
  "site": {},
  "navigation": {},
  "homepage": {},
  "orchestra": {},
  "academy": {},
  "partners": {},
  "media": {},
  "contact": {},
  "seo": {}
}
```

---

# 8. Site Section

Purpose:

Global website information.

Example:

```json
{
  "site": {
    "name": "Wenzhou City Symphony Orchestra",
    "tagline": "..."
  }
}
```

---

# 9. Navigation Section

Purpose:

Global navigation.

Example:

```json
{
  "navigation": {
    "main": [],
    "footer": []
  }
}
```

---

# 10. Homepage Section

Purpose:

Homepage content.

Suggested structure:

```json
{
  "homepage": {
    "hero": {},
    "features": [],
    "statistics": [],
    "highlights": []
  }
}
```

---

# 11. Orchestra Section

Purpose:

Public orchestra information.

Suggested structure:

```json
{
  "orchestra": {
    "history": "",
    "mission": "",
    "vision": "",
    "milestones": []
  }
}
```

---

# 12. Academy Section

Purpose:

Public academy information.

Suggested structure:

```json
{
  "academy": {
    "overview": "",
    "mission": "",
    "programs": []
  }
}
```

---

# 13. Partners Section

Suggested structure:

```json
{
  "partners": [
    {
      "name": "",
      "description": "",
      "website": ""
    }
  ]
}
```

---

# 14. Media Section

Suggested structure:

```json
{
  "media": {
    "featuredVideos": [],
    "featuredPhotos": []
  }
}
```

---

# 15. Contact Section

Suggested structure:

```json
{
  "contact": {
    "phone": "",
    "email": "",
    "address": "",
    "socials": []
  }
}
```

---

# 16. SEO Section

Suggested structure:

```json
{
  "seo": {
    "defaultTitle": "",
    "defaultDescription": "",
    "keywords": []
  }
}
```

---

# 17. API Rules

Current API:

```text id="cm023"
/api/content-map
```

Allowed actions:

```text id="cm024"
read content
update content
publish content
```

Not allowed:

```text id="cm025"
manage students
manage teachers
manage grades
manage permissions
```

---

# 18. Content Versioning

Recommended future enhancement:

Each content update should record:

```text id="cm026"
editor
timestamp
old version
new version
```

Future model:

```text id="cm027"
ContentRevision
```

---

# 19. Content Validation Rules

Before saving content:

Validate:

```text id="cm028"
required fields
string length
URL format
image references
```

Reject invalid content.

---

# 20. Image Management Rules

Store:

```text id="cm029"
image paths
image metadata
alt text
```

Do not store:

```text id="cm030"
binary image data
```

Use object storage or uploads.

---

# 21. Future CMS Expansion

Future upgrades may include:

```text id="cm031"
rich text editor
draft mode
scheduled publishing
version history
multi-language support
```

Current architecture should support this without redesign.

---

# 22. Common Mistakes

Never:

* Store academic records in content-map
* Store permissions in content-map
* Store enrollment data in content-map
* Use content-map as a database
* Use content-map for workflow state
* Use content-map for audit logs

---

# 23. Decision Checklist

Before adding anything to content-map, ask:

```text id="cm032"
Is this public?

Is this display-only?

Is this non-transactional?

Does it affect business workflows?

Would losing this data break operations?
```

If the answer to the last two questions is YES:

```text id="cm033"
Use Prisma instead.
```

---

# 24. Golden Rule

If content exists primarily to be READ:

```text id="cm034"
content-map
```

If content exists primarily to be MANAGED:

```text id="cm035"
database
```

---

# Content Summary

content-map manages:

* Website content
* Marketing copy
* Navigation
* Public information

Prisma manages:

* Users
* Students
* Teachers
* Courses
* Grades
* Permissions
* Workflows

Never mix the two.
