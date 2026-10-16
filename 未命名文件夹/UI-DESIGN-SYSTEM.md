# UI-DESIGN-SYSTEM.md

# Wenzhou City Orchestra Website

# Design System & UI Standards

Version: 1.0

---

# 1. Purpose

This document defines UI and UX standards for the entire project.

Goals:

* Consistency
* Professional appearance
* Long-term maintainability
* Clear visual hierarchy
* Separation between Public Website and Academy System

---

# 2. Design Philosophy

This project contains two independent products:

```text id="ui001"
Product A
Public Orchestra Website

Product B
Academy Management System
```

Each product must have its own visual identity.

---

# 3. Product A

# Public Orchestra Website

Purpose:

```text id="ui002"
Branding
Concert Promotion
Audience Engagement
Public Communication
```

Target users:

```text id="ui003"
Audience
Parents
Students
Sponsors
Media
Partners
```

Visual tone:

```text id="ui004"
Elegant
International
Professional
Artistic
Minimal
```

References:

* Berlin Philharmonic
* London Symphony Orchestra
* Singapore Symphony Orchestra

---

# 4. Product B

# Academy Management System

Purpose:

```text id="ui005"
Teaching
Administration
Scheduling
Academic Operations
```

Target users:

```text id="ui006"
Students
Teachers
Academic Office
Student Affairs
Dean
```

Visual tone:

```text id="ui007"
Clear
Efficient
Functional
Professional
Data-Oriented
```

References:

```text id="ui008"
University Portal
Conservatory Administration System
Academic ERP
```

---

# 5. Visual Separation Rule

The two products must feel related but different.

Users should instantly recognize:

```text id="ui009"
Am I on the public website?

or

Am I inside the academy system?
```

without reading text.

---

# 6. Color System

## Public Website

Primary:

```text id="ui010"
Deep Navy
```

Meaning:

```text id="ui011"
Professional
Musical
Elegant
```

Accent:

```text id="ui012"
Gold
```

Meaning:

```text id="ui013"
Artistic
Prestige
Concert Hall
```

Use:

```text id="ui014"
Hero Sections
Call To Actions
Concert Highlights
```

---

## Academy System

Primary:

```text id="ui015"
Blue
```

Meaning:

```text id="ui016"
Academic
Reliable
Administrative
```

Use:

```text id="ui017"
Navigation
Tables
Dashboards
Forms
```

---

# 7. Typography

Preferred hierarchy:

```text id="ui018"
H1
H2
H3

Body

Caption
```

Never skip levels.

Bad:

```text id="ui019"
H1 → H4
```

Good:

```text id="ui020"
H1 → H2 → H3
```

---

# 8. Spacing System

Use consistent spacing.

Preferred scale:

```text id="ui021"
4
8
12
16
24
32
48
64
```

Avoid arbitrary values.

Bad:

```text id="ui022"
13px
19px
27px
```

---

# 9. Layout Width

Public website:

```text id="ui023"
max-w-7xl
```

preferred.

Content should breathe.

---

Academy system:

```text id="ui024"
w-full
```

preferred.

Data density matters more.

---

# 10. Component Philosophy

Before creating a component:

Ask:

```text id="ui025"
Does a similar component already exist?
```

If yes:

Reuse it.

---

# 11. Button System

Only one shared Button component.

Location:

```text id="ui026"
components/ui/Button
```

Variants:

```text id="ui027"
primary
secondary
outline
danger
ghost
```

Do not create:

```text id="ui028"
SpecialButton
HeroButton
MagicButton
```

---

# 12. Card System

Use a shared Card component.

Variants:

```text id="ui029"
Concert Card
Teacher Card
Student Card
Statistic Card
```

Built on same base card.

---

# 13. Form System

Forms should use:

```text id="ui030"
Label
Input
Textarea
Select
Button
```

Consistent spacing.

Consistent validation display.

---

# 14. Tables

Academy system should use tables heavily.

Examples:

```text id="ui031"
Students
Teachers
Grades
Schedules
Audit Logs
```

Requirements:

```text id="ui032"
Pagination
Filtering
Sorting
```

---

# 15. Dashboard Standards

Dashboard cards should answer:

```text id="ui033"
What happened?

What needs attention?

What should I do next?
```

Avoid decorative widgets.

---

# 16. Navigation Standards

Public Website:

```text id="ui034"
Top Navigation
```

Items:

```text id="ui035"
About
Concerts
Musicians
Academy
Media
Partners
Contact
```

---

Academy:

```text id="ui036"
Sidebar Navigation
```

Preferred.

Supports:

```text id="ui037"
Students
Teachers
Courses
Schedules
Grades
```

---

# 17. Mobile Strategy

Public Website:

```text id="ui038"
Mobile First
```

Required.

---

Academy:

```text id="ui039"
Desktop First
Tablet Friendly
```

Acceptable.

Most users operate on desktop.

---

# 18. Empty States

Every page must handle:

```text id="ui040"
No Data
```

Example:

```text id="ui041"
No Courses Available

No Concerts Published

No Notifications
```

Never show blank screens.

---

# 19. Loading States

Every async page requires:

```text id="ui042"
Loading UI
```

Examples:

```text id="ui043"
Skeleton
Spinner
Placeholder
```

Never leave users guessing.

---

# 20. Error States

Every page requires:

```text id="ui044"
Error UI
```

Examples:

```text id="ui045"
Permission Denied

Not Found

Network Error
```

---

# 21. Accessibility

Minimum requirements:

```text id="ui046"
Keyboard Navigation

Visible Focus State

Alt Text

ARIA Labels
```

Required for public pages.

---

# 22. Media Standards

Images:

```text id="ui047"
next/image
```

required.

---

Videos:

```text id="ui048"
Lazy Load
```

preferred.

---

# 23. Animation Rules

Use animation sparingly.

Allowed:

```text id="ui049"
Fade
Slide
Hover
```

Avoid:

```text id="ui050"
Heavy motion
Distracting effects
```

Music websites should feel refined.

---

# 24. Public Website Page Pattern

Recommended structure:

```text id="ui051"
Hero

↓

Key Message

↓

Highlights

↓

Content

↓

CTA

↓

Footer
```

---

# 25. Academy Page Pattern

Recommended structure:

```text id="ui052"
Header

↓

Statistics

↓

Filters

↓

Table

↓

Actions
```

---

# 26. Dark Mode

Future support recommended.

Current implementation:

```text id="ui053"
Optional
```

Do not block future adoption.

---

# 27. Design Debt Prevention

Never:

* Create duplicate buttons
* Create duplicate cards
* Hardcode colors
* Hardcode spacing
* Use random typography sizes
* Introduce new UI patterns without reason

---

# 28. Component Structure

Recommended:

```text id="ui054"
components/ui

Button
Card
Dialog
Table
Input
Select
Tabs
Badge
```

Domain components:

```text id="ui055"
components/concerts
components/academy
components/musicians
```

---

# 29. Golden Rule

Public Website should feel like:

```text id="ui056"
A Professional Orchestra
```

Academy System should feel like:

```text id="ui057"
A Professional Conservatory
```

Neither should feel like a generic startup dashboard.

---

# Design System Summary

Public Website:

Elegant
International
Artistic
Minimal

Academy System:

Efficient
Academic
Structured
Data-Oriented

Consistency is more important than creativity.

Maintainability is more important than visual novelty.
