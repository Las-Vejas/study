# HTTP API

Everything in Study Tracker is available over a JSON HTTP API under `/api`. The app itself uses it, and so does the MCP server: each MCP tool and its route call the same function, so the rules are identical everywhere.

**OpenAPI:** the full machine-readable description, generated from the same validation schemas, is at [`/api/openapi.json`](/api/openapi.json). Import it into Postman, Insomnia or a code generator.

## Authentication

- **In the browser:** the session cookie from signing in.
- **From scripts:** `Authorization: Bearer <token>` with a personal access token from **Settings → AI connections** (or an OAuth access token). The token needs the [scope](/docs/mcp#permissions-scopes) shown for each route.

```bash
curl -H "Authorization: Bearer stp_…" https://<host>/api/stats/today
```

## Requests and errors

- Bodies are JSON. Path parameters (`:id`) and query parameters are merged with the body.
- Dates are ISO 8601 date-times with an offset, e.g. `2026-12-01T17:00:00+01:00`.
- Subjects, topics, papers and tasks can be named as described in [naming things](/docs/mcp#naming-things).
- Creates that may be replayed (sessions, question logs, quiz answers, timer stops, quiz attempts) accept a `clientId`. Sending the same `clientId` twice creates one record. The offline queue relies on this.
- Errors are `{ "error": "message", "fields": { "field": "message" } }` with status 400 (validation), 401 (not signed in), 403 (missing scope or not a superadmin), 404 (not found or not yours), 409 (conflict, e.g. the timer changed on another device; the body then has `current`) or 413 (over the file size limit or quota).

## Uploading a file

1. `POST /api/files/uploads` with `{ name, mimeType, size, role, testId? }` returns a presigned `upload.url`.
2. `PUT` the bytes to that URL with the same `Content-Type`.
3. `POST /api/files/:id/confirm`. The server checks the object and makes the file available.

PDF, JPEG and PNG are accepted. The app converts HEIC photos to JPEG before uploading.

## Routes

The tables below are generated from the code. The OpenAPI document has every parameter.

<!-- routes:start -->
### Subjects

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/subjects` | read | List subjects (MCP `subject_list`) |
| `GET /api/subjects/:id` | read | Get a subject (MCP `subject_get`) |
| `POST /api/subjects` | write | Add a subject (MCP `subject_create`) |
| `PATCH /api/subjects/:id` | write | Edit a subject (MCP `subject_update`) |
| `DELETE /api/subjects/:id` | write | Delete a subject (MCP `subject_delete`) |
| `GET /api/subjects/presets` | read | List subject presets (MCP `subject_presets`) |
| `POST /api/subjects/setup` | write | Set up subjects (MCP `subject_setup`) |
| `GET /api/catalog` | read | Subjects with topics and papers (MCP `subject_catalog`) |

### Topics

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/topics` | read | List topics (MCP `topic_list`) |
| `GET /api/topics/:id` | read | Topic detail (MCP `topic_get`) |
| `POST /api/topics` | write | Add a topic (MCP `topic_create`) |
| `POST /api/topics/bracket` | write | Add Bracket's topics (MCP `topic_add_bracket`) |
| `PATCH /api/topics/:id` | write | Edit a topic (MCP `topic_update`) |
| `DELETE /api/topics/:id` | write | Delete a topic (MCP `topic_delete`) |
| `POST /api/topics/reorder` | write | Reorder topics (MCP `topic_reorder`) |

### Papers

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/papers` | read | List papers (MCP `paper_list`) |
| `GET /api/papers/:id` | read | Get a paper (MCP `paper_get`) |
| `POST /api/papers` | write | Add a paper (MCP `paper_create`) |
| `PATCH /api/papers/:id` | write | Edit a paper (MCP `paper_update`) |
| `DELETE /api/papers/:id` | write | Delete a paper (MCP `paper_delete`) |

### Question log

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/questions` | read | List logged questions (MCP `question_list`) |
| `GET /api/questions/:id` | read | Get a logged question (MCP `question_get`) |
| `POST /api/questions` | write | Log a question (MCP `question_create`) |
| `PUT /api/questions/:id` | write | Replace a logged question |
| `PATCH /api/questions/:id` | write | Update a logged question (MCP `question_update`) |
| `DELETE /api/questions/:id` | write | Delete a logged question (MCP `question_delete`) |

### Timer

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/timer` | read | Get the timer (MCP `timer_get`) |
| `POST /api/timer` | write | Start a timer (MCP `timer_start`) |
| `POST /api/timer/events` | write | Pause, resume or skip (MCP `timer_control`) |
| `PATCH /api/timer` | write | Change the timer's subject or topic (MCP `timer_tag`) |
| `POST /api/timer/stop` | write | Stop the timer (MCP `timer_stop`) |

### Study sessions

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/sessions` | read | List study sessions (MCP `session_list`) |
| `GET /api/sessions/:id` | read | Get a study session (MCP `session_get`) |
| `POST /api/sessions` | write | Add a study session (MCP `session_create`) |
| `PATCH /api/sessions/:id` | write | Edit a study session (MCP `session_update`) |
| `DELETE /api/sessions/:id` | write | Delete a study session (MCP `session_delete`) |

### Calendar

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/calendar` | read | List calendar events (MCP `calendar_list`) |
| `GET /api/blocks/:id` | read | Get a study block (MCP `calendar_block_get`) |
| `POST /api/blocks` | write | Add a study block (MCP `calendar_block_create`) |
| `PATCH /api/blocks/:id` | write | Edit a study block (MCP `calendar_block_update`) |
| `DELETE /api/blocks/:id` | write | Delete a study block (MCP `calendar_block_delete`) |
| `GET /api/calendar/planned-vs-actual` | read | Planned vs actual (MCP `calendar_planned_vs_actual`) |

### Revision plans

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/plans/context` | read | Planning context (MCP `plan_get_context`) |
| `POST /api/plans` | write | Propose a revision plan (MCP `plan_propose`) |
| `GET /api/plans` | read | List revision plans (MCP `plan_list`) |
| `GET /api/plans/:id` | read | Get a revision plan (MCP `plan_get`) |
| `POST /api/plans/:id/accept` | write | Accept a revision plan (MCP `plan_accept`) |
| `POST /api/plans/:id/reject` | write | Reject a revision plan (MCP `plan_reject`) |

### Tests

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/tests` | read | List tests (MCP `test_list`) |
| `GET /api/tests/:id` | read | Get a test (MCP `test_get`) |
| `POST /api/tests` | write | Add a test (MCP `test_create`) |
| `PATCH /api/tests/:id` | write | Edit a test (MCP `test_update`) |
| `POST /api/tests/:id/result` | write | Add a test result (MCP `test_set_result`) |
| `DELETE /api/tests/:id` | write | Delete a test (MCP `test_delete`) |

### Files

| Route | Scope | What it does |
| --- | --- | --- |
| `POST /api/files/uploads` | files | Start an upload |
| `POST /api/files/:id/confirm` | files | Confirm an upload |
| `GET /api/files` | read | List files (MCP `file_list`) |
| `GET /api/files/:id` | read | Get a file's details (MCP `file_get`) |
| `GET /api/files/:id/pages` | files | Look at a file (MCP `file_get_pages`) |
| `GET /api/files/:id/pages/:page` | files | Page image |
| `GET /api/files/:id/content` | files | Download a file |
| `GET /api/files/:id/download-url` | files | Download link (MCP `file_download_url`) |
| `PATCH /api/files/:id` | write | Rename or relink a file (MCP `file_update`) |
| `DELETE /api/files/:id` | files | Delete a file (MCP `file_delete`) |
| `GET /api/files/usage` | read | Storage usage (MCP `file_usage`) |

### Claude inbox

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/tasks` | read | List Claude inbox tasks (MCP `task_list`) |
| `GET /api/tasks/counts` | read | Inbox counts (MCP `task_counts`) |
| `GET /api/tasks/:taskId` | read | Get a task |
| `GET /api/tasks/:taskId/claude` | read | Read a task (MCP `task_read`) |
| `POST /api/tasks` | write | Create a task (MCP `task_create`) |
| `POST /api/tasks/:taskId/fail` | write | Report a task can't be done (MCP `task_fail`) |
| `POST /api/tasks/:taskId/cancel` | write | Cancel a task (MCP `task_cancel`) |
| `POST /api/tasks/:taskId/retry` | write | Retry a task (MCP `task_retry`) |

### Marking

| Route | Scope | What it does |
| --- | --- | --- |
| `POST /api/tasks/:taskId/marking` | write | Submit marks (MCP `marking_submit`) |
| `GET /api/drafts` | read | List marking drafts (MCP `marking_list_drafts`) |
| `GET /api/drafts/:id` | read | Get a marking draft (MCP `marking_get_draft`) |
| `PATCH /api/drafts/items/:itemId` | write | Correct a draft item (MCP `marking_update_item`) |
| `POST /api/drafts/:id/accept` | write | Accept a marking draft (MCP `marking_accept`) |
| `POST /api/drafts/:id/reject` | write | Reject a marking draft (MCP `marking_reject`) |

### Quiz

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/quiz/context` | read | Quiz context (MCP `quiz_generation_context`) |
| `POST /api/quizzes` | write | Save a quiz (MCP `quiz_create`) |
| `POST /api/tasks/:taskId/extracted` | write | Save extracted questions (MCP `quiz_save_extracted`) |
| `GET /api/quizzes` | read | List quizzes (MCP `quiz_list`) |
| `GET /api/quizzes/:id` | read | Get a quiz (MCP `quiz_get`) |
| `DELETE /api/quizzes/:id` | write | Delete a quiz (MCP `quiz_delete`) |
| `POST /api/quizzes/retry-wrong` | write | Retry wrong answers (MCP `quiz_retry_wrong`) |
| `POST /api/quizzes/weakest` | write | Quick quiz on weakest topics (MCP `quiz_weakest`) |
| `POST /api/quizzes/:quizId/attempts` | write | Start a quiz (MCP `quiz_attempt_start`) |
| `GET /api/attempts/:id` | read | Get an attempt (MCP `quiz_attempt_get`) |
| `GET /api/attempts` | read | List attempts (MCP `quiz_attempt_list`) |
| `PUT /api/attempts/:attemptId/answers/:questionId` | write | Answer a question (MCP `quiz_answer`) |
| `POST /api/attempts/:id/submit` | write | Submit an attempt (MCP `quiz_attempt_submit`) |
| `GET /api/quiz-questions` | read | List bank questions (MCP `quiz_question_list`) |
| `GET /api/quiz-questions/:id` | read | Get a bank question (MCP `quiz_question_get`) |
| `POST /api/quiz-questions` | write | Add a bank question (MCP `quiz_question_create`) |
| `PATCH /api/quiz-questions/:id` | write | Edit a bank question (MCP `quiz_question_update`) |
| `DELETE /api/quiz-questions/:id` | write | Delete a bank question (MCP `quiz_question_delete`) |

### Stats

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/stats` | read | Score stats (MCP `stats_questions`) |
| `GET /api/insights` | read | Insights (MCP `stats_insights`) |
| `GET /api/stats/study` | read | Study time stats (MCP `stats_study`) |
| `GET /api/stats/study-vs-results` | read | Study time against results (MCP `stats_study_vs_results`) |
| `GET /api/stats/today` | read | Today's study progress (MCP `stats_today`) |
| `GET /api/stats/tests` | read | Test results over time (MCP `stats_tests`) |

### Settings

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/settings` | read | Get settings (MCP `settings_get`) |
| `PATCH /api/settings` | write | Update settings (MCP `settings_update`) |
| `GET /api/settings/availability` | read | Get availability (MCP `settings_availability_get`) |
| `PUT /api/settings/availability` | write | Set availability (MCP `settings_availability_set`) |
| `GET /api/settings/calendar-feed` | read | Calendar feed status (MCP `settings_calendar_feed`) |
| `POST /api/settings/calendar-feed` | write | New calendar feed URL |
| `DELETE /api/settings/calendar-feed` | write | Turn off the calendar feed (MCP `settings_calendar_feed_disable`) |
| `GET /api/settings/bracket` | read | Bracket connection (MCP `settings_bracket_get`) |
| `PUT /api/settings/bracket` | write | Connect Bracket |
| `DELETE /api/settings/bracket` | write | Disconnect Bracket (MCP `settings_bracket_disconnect`) |
| `GET /api/settings/recall` | read | Recall connection (MCP `settings_recall_get`) |
| `PUT /api/settings/recall` | write | Connect Recall |
| `PATCH /api/settings/recall` | write | Choose subjects for Recall folders (MCP `settings_recall_folders`) |
| `DELETE /api/settings/recall` | write | Disconnect Recall (MCP `settings_recall_disconnect`) |

### Data

| Route | Scope | What it does |
| --- | --- | --- |
| `POST /api/import` | write | Import questions from CSV (MCP `data_import_csv`) |
| `GET /api/backup` | files | Full backup |
| `GET /api/export` | read | Export the question log (MCP `data_export_csv`) |
| `POST /api/bracket/sync` | write | Copy from Bracket (MCP `data_bracket_sync`) |
| `POST /api/recall/sync` | write | Log time from Recall (MCP `data_recall_sync`) |


### Superadmin

| Route | Scope | What it does |
| --- | --- | --- |
| `GET /api/admin/users` | admin | List users (MCP `admin_user_list`) |
| `POST /api/admin/users` | admin | Add a user (MCP `admin_user_create`) |
| `PATCH /api/admin/users/:id` | admin | Change a user (MCP `admin_user_update`) |
| `DELETE /api/admin/users/:id` | admin | Delete a user (MCP `admin_user_delete`) |
| `POST /api/admin/users/:id/sign-out` | admin | Sign a user out everywhere (MCP `admin_user_sign_out`) |
| `GET /api/admin/storage` | admin | Storage overview (MCP `admin_storage`) |
| `GET /api/admin/activity` | admin | App activity (MCP `admin_activity`) |
| `PATCH /api/admin/storage` | admin | Set storage limits (MCP `admin_storage_limits`) |
| `PUT /api/admin/users/:userId/quota` | admin | Set a user's quota (MCP `admin_user_quota`) |
<!-- routes:end -->

### Account and other routes

| Route | What it does |
| --- | --- |
| `POST /api/auth/login`, `POST /api/auth/logout` | Sign in and out (cookie) |
| `GET/PATCH /api/me` | Your profile and time zone |
| `POST /api/me/password` | Change your password |
| `GET/POST /api/me/tokens`, `DELETE /api/me/tokens/:id` | Personal access tokens (with `scopes`) |
| `DELETE /api/me/sessions/:id`, `POST /api/me/sessions/revoke-others` | Signed-in devices |
| `DELETE /api/me/connections/:clientId` | Disconnect an OAuth app |
| `POST /api/import` | CSV import: multipart `file`, `text/csv` body, or JSON `{ "csv": "…" }` |
| `GET /api/calendar/feed/<token>.ics` | Private iCal feed (the token in the URL is the credential) |
| `GET /api/health` | Health check |
| `/api/mcp` | The MCP server |
