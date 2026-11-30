# EduCompiler API

Base URL (local): `http://localhost:5000/api`

Success: `{ "success": true, "data": ... }`
Error: `{ "success": false, "message": "..." }`

## Public endpoints

| Method | Path | Body | Description |
|---|---|---|---|
| GET | /health | | Service and database status |
| POST | /compiler/lexical | `{ "source": string }` | Tokens |
| POST | /compiler/syntax | `{ "source": string }` | Tokens and AST |
| POST | /compiler/semantic | `{ "source": string }` | Plus symbol table |
| POST | /compiler/compile | `{ "source": string }` | All phases |
| GET | /lessons | | List lessons (no content) |
| GET | /lessons/:id | | One lesson with content |
| GET | /exercises | | List exercises |
| GET | /exercises/:id | | One exercise (no answer key) |
| POST | /auth/register | `{ "name", "email", "password" }` | Register a student |
| POST | /auth/login | `{ "email", "password" }` | Log in |
| GET | /auth/me | | Current user; requires a Bearer token |

## Authenticated notifications

Send `Authorization: Bearer <token>` with each request. Notification records and unread counts
are scoped to the authenticated user; an ID belonging to another user returns 404.

| Method | Path | Description |
|---|---|---|
| GET | /notifications | Latest 30 notifications and total unread count |
| PATCH | /notifications/:id/read | Mark one owned notification as read |
| PATCH | /notifications/read-all | Mark all owned notifications as read |
| DELETE | /notifications/:id | Delete one owned notification |
| POST | /admin/notifications | Admin-only role-targeted announcement or important message |

The admin broadcast body is `{ "title", "message", "category", "audience", "href?" }`.
`category` is `ANNOUNCEMENT` or `IMPORTANT`; `audience` is `ALL`, `STUDENT`, `TEACHER`, or
`ADMIN`. Optional `href` must be an internal path beginning with `/`.

The Socket.IO endpoint runs on the API origin. Connect with `auth: { token }` and listen for
`notifications:changed`; the event contains no notification data, so clients reload their own
authorized list through `GET /notifications`. Invalid or expired tokens cannot join user rooms.
Course lesson changes notify students and teachers. New registrations and successful lesson or
exercise completions notify administrators; a successful exercise submission also notifies the
submitting user. The notification bell shows each user's unread count.

Teachers are assigned by an administrator; public registration always creates a student.
`GET /admin/users`, `PATCH /admin/users/:id/role` (`{ "role": "STUDENT" | "TEACHER" }`), and
`DELETE /admin/users/:id` are administrator-only.

Compiling invalid code returns HTTP 200 with `data.status = "FAILED"`, `data.failedPhase`
and `data.errors`. HTTP 400 means the request itself was bad (for example, no `source`).

Status codes: 400 invalid request, 404 not found, 413 body too large, 429 too many requests.
