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
| GET | /notifications?page=1&limit=20&filter=all | Paginated notifications and unread count |
| GET | /notifications/unread-count | Current user's unread count |
| PATCH | /notifications/:id/read | Mark one owned notification as read |
| PATCH | /notifications/read-all | Mark all owned notifications as read |
| DELETE | /notifications/:id | Delete one owned notification |
| DELETE | /notifications | Delete all notifications belonging to the current user |
| POST | /admin/notifications | Admin-only role-targeted announcement or important message |

`page` starts at 1, `limit` is between 1 and 50 (default 20), and `filter` is `all`, `unread`, or
`read` (default `all`). A list response includes `notifications`, `unreadCount`, `total`, `page`,
`limit`, and `hasMore`. Each notification includes its category, optional actor/entity metadata,
optional internal `href`, `readAt`, and `createdAt`. Opening the bell does not mark notifications
as read.

The admin broadcast body is `{ "title", "message", "category", "audience", "href?" }`.
`category` is `ANNOUNCEMENT` or `IMPORTANT`; `audience` is `ALL`, `STUDENT`, `TEACHER`, or
`ADMIN`. Optional `href` must be an internal path beginning with `/`.

The Socket.IO endpoint runs on the API origin. Connect with `auth: { token }` and listen for
`notifications:changed`; the event contains only a change type (`new` or `updated`), so clients
reload their own authorized list through `GET /notifications`. Invalid or expired tokens cannot
join user rooms. Admin lesson and exercise changes notify students and teachers. New registrations
and successful lesson completions notify administrators. Exercise submissions notify
administrators, and successful submissions also notify the submitting student. Role changes notify
the affected user. Admin broadcasts can target any supported audience. Repeated lesson completion
and entity-change events are protected by database idempotency keys.

## Database setup

The global notification migration adds notification categories, actor/entity metadata, idempotency
keys, and indexes. From `server`, apply migrations before starting the updated API:

```sh
npm run prisma:deploy
npx prisma generate
```

`DIRECT_URL` must be set to the direct (non-pooled) PostgreSQL connection for migrations;
`DATABASE_URL` remains the application connection. No new environment variables are required.
`npm run dev` and `npm start` generate Prisma Client automatically but do not apply migrations.

Teachers are assigned by an administrator; public registration always creates a student.
`GET /admin/users`, `PATCH /admin/users/:id/role` (`{ "role": "STUDENT" | "TEACHER" }`), and
`DELETE /admin/users/:id` are administrator-only.

Compiling invalid code returns HTTP 200 with `data.status = "FAILED"`, `data.failedPhase`
and `data.errors`. HTTP 400 means the request itself was bad (for example, no `source`).

Status codes: 400 invalid request, 404 not found, 413 body too large, 429 too many requests.
