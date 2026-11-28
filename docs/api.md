# HTTP API

The web app uses a JSON API under `/api`. Everything except `/api/health`, `/api/auth/login` and `/api/mcp` needs the signed-in **session cookie**, and every route only sees the signed-in user's data. For scripts and AI agents, the [MCP server](/docs/mcp) with a token is the better option.

## Errors

Every error has the same shape:

```json
{ "error": "Validation failed", "fields": { "scoreGained": "Score cannot be higher than marks" } }
```

`fields` is only present for validation errors. Status codes: `400` validation, `401` not signed in, `403` superadmin only, `404` not found (including other users' records), `409` conflict (duplicate name/number/code, or deleting something that still has questions), `429` too many sign-in attempts.

## Routes

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | Public. `200 {"status":"ok"}` when the database answers, `503` otherwise |
| `POST /api/auth/login` | `{ email, password, timeZone? }` sets the session cookie |
| `POST /api/auth/logout` | Ends the current session |
| `GET /api/me`, `PATCH /api/me` | Your profile: `{ name, email, timeZone }` |
| `POST /api/me/password` | `{ currentPassword, newPassword, confirmPassword }`. Signs out your other sessions |
| `DELETE /api/me/sessions/:id`, `POST /api/me/sessions/revoke-others` | Sign out devices |
| `GET, POST /api/me/tokens`, `DELETE /api/me/tokens/:id` | Personal access tokens. `POST { name, expiresInDays? }` returns the token once |
| `DELETE /api/me/connections/:clientId` | Disconnect an OAuth app |
| `GET, POST /api/subjects` | List (with counts) / create `{ name, code?, level?, colour? }` |
| `GET, PATCH, DELETE /api/subjects/:id` | Read (with topics and papers) / update / delete. Returns 409 if it has questions, unless you pass `?deleteQuestions=true` |
| `GET /api/topics?subjectId=`, `POST /api/topics` | List / create `{ subjectId, number, name, level? }` |
| `GET, PATCH, DELETE /api/topics/:id` | Read / update `{ number, name, level? }` / delete (same `deleteQuestions` rule) |
| `POST /api/topics/reorder` | `{ subjectId, topicIds }` renumbers the topics 1..n in that order |
| `GET /api/papers?subjectId=`, `POST /api/papers` | List / create `{ subjectId, code, name }` |
| `GET, PATCH, DELETE /api/papers/:id` | Read / update / delete |
| `GET /api/questions` | Filters: `subjectId`, `topicId`, `paperId`, `mistakeType`, `minScore`, `maxScore` (percent), `sort=newest\|oldest` |
| `POST /api/questions` | Create (see the body below) |
| `GET, PUT, DELETE /api/questions/:id` | Read / replace / delete |
| `GET /api/stats?subjectId=` | Dashboard numbers. Leave out `subjectId` for all subjects |
| `GET /api/insights?subjectId=` | Insights |
| `GET /api/export` | CSV download |
| `POST /api/import` | Multipart `file` field or raw CSV body. Returns counts and per-line errors |
| `GET, POST /api/admin/users` | Superadmin: list / create `{ name, email, password, role, starterSubjects }` |
| `PATCH, DELETE /api/admin/users/:id` | Superadmin: `{ name?, role?, disabled?, password? }` / delete with all data |
| `POST /api/admin/users/:id/sign-out` | Superadmin: end every session and revoke every token of a user |

## Question body

```json
{
  "subjectId": "…",
  "topicId": "…",
  "paperId": "…",
  "session": "June 2023",
  "variant": "Variant 2",
  "questionNumber": "3(b)",
  "subtopic": null,
  "marks": 4,
  "scoreGained": 3,
  "commandWord": "Explain",
  "mistakeType": "UNITS",
  "notes": null
}
```

`paperId`, `variant`, `subtopic`, `commandWord` and `notes` are optional. `mistakeType` defaults to `NONE`.
