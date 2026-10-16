# API-STANDARDS.md

# Wenzhou City Orchestra Website

# API Design Standards

Version: 1.0

---

# 1. Purpose

This document defines API design standards for:

```text
/api/*
```

Goals:

* Consistency
* Maintainability
* Security
* Scalability
* Predictability

All APIs must follow this document.

---

# 2. API Architecture

API structure:

```text
/api/auth
/api/content-map

/api/student
/api/teacher

/api/admin

/api/student-affairs
```

Each domain owns its own endpoints.

Never mix domains.

---

# 3. Response Standard

Every successful response must follow:

```json
{
  "success": true,
  "data": {}
}
```

Example:

```json
{
  "success": true,
  "data": {
    "studentId": "2025001",
    "name": "John Doe"
  }
}
```

---

# 4. Error Response Standard

All failures must follow:

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Permission denied"
  }
}
```

Never return:

```json
{
  "error": "something went wrong"
}
```

---

# 5. HTTP Status Rules

200

```text
Success
```

201

```text
Created
```

400

```text
Bad Request
```

401

```text
Not Authenticated
```

403

```text
Permission Denied
```

404

```text
Resource Not Found
```

409

```text
Conflict
```

422

```text
Validation Failed
```

500

```text
Server Error
```

---

# 6. Authentication Rules

Protected APIs must verify:

```text
session
```

Example:

```ts
const session = await getServerSession(authOptions)

if (!session) {
  return unauthorized()
}
```

---

# 7. Authorization Rules

Protected APIs must verify:

```text
role
permission
ownership
```

Example order:

```text
1 Session

2 Permission

3 Ownership

4 Execute
```

---

# 8. Validation Rules

All incoming data must be validated.

Recommended:

```text
zod
```

Example:

```ts
const schema = z.object({
  name: z.string(),
  phone: z.string()
})
```

Never trust request body.

---

# 9. Route Naming

Use nouns.

Good:

```text
/api/students
/api/courses
/api/grades
```

Bad:

```text
/api/getStudents
/api/createStudent
```

Use HTTP verbs properly.

---

# 10. GET Rules

GET must never modify data.

Allowed:

```text
view
search
filter
```

Forbidden:

```text
create
update
delete
```

---

# 11. POST Rules

Use for:

```text
create
submit
upload
```

---

# 12. PATCH Rules

Use for:

```text
partial updates
```

Example:

```text
update grade comment
```

---

# 13. DELETE Rules

Prefer soft delete.

Avoid physical deletion.

---

# 14. Pagination Standard

Required for large lists.

Response:

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 300
  }
}
```

---

# 15. Filtering Standard

Use query parameters.

Example:

```text
/api/students?page=1
/api/students?major=violin
/api/students?status=ACTIVE
```

---

# 16. Sorting Standard

Example:

```text
?sortBy=createdAt
&order=desc
```

---

# 17. Audit Requirements

The following APIs must write AuditLog:

```text
create student
update student

create teacher
update teacher

assign course

approve grades

change permissions

publish notices
```

Mandatory.

---

# 18. Content APIs

```text
/api/content-map
```

Allowed:

```text
GET
PUT
```

Must require:

```text
content:manage
```

for updates.

---

# 19. Student APIs

Namespace:

```text
/api/student/*
```

Ownership required.

Student may only access:

```text
own records
```

---

# 20. Teacher APIs

Namespace:

```text
/api/teacher/*
```

Teacher may only access:

```text
assigned courses
assigned students
```

---

# 21. Admin APIs

Namespace:

```text
/api/admin/*
```

Always require permission checks.

Never trust route access alone.

---

# 22. Student Affairs APIs

Namespace:

```text
/api/student-affairs/*
```

Must require:

```text
student_affairs role
or permission
```

---

# 23. Error Codes

Recommended codes:

```text
UNAUTHORIZED

FORBIDDEN

NOT_FOUND

VALIDATION_ERROR

ALREADY_EXISTS

CONFLICT

INTERNAL_ERROR
```

---

# 24. Logging

Log:

```text
endpoint
method
actor
duration
status
```

Do not log:

```text
password
tokens
secrets
```

---

# 25. Golden Rule

Every endpoint must answer:

```text
Who can call it?

What data can they access?

What data can they modify?

Should this action be audited?
```

If these questions are unclear:

Do not implement the endpoint yet.
