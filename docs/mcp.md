# AI assistants (MCP)

Study Tracker has an **MCP server** (Model Context Protocol). An AI assistant connected to it, such as Claude, can do everything the app can do for you: start the timer, plan revision, read your papers and photos, mark your answers, write quizzes, and log questions.

**The app never calls an AI model itself.** All the AI work happens in Claude (claude.ai, Claude Desktop or Claude Code), which reads and writes your data through this server. You don't need an Anthropic API key; your Claude subscription is enough.

The assistant acts as **you**: it sees only your data, and only what the permissions you gave it allow.

## Server URL

```
https://<your-study-tracker>/api/mcp
```

Copy it from **Settings → AI connections**. The transport is Streamable HTTP.

## claude.ai and Claude Desktop

1. In Claude, open **Settings → Connectors → Add custom connector**.
2. Paste the server URL and add it.
3. Click **Connect**. A Study Tracker page opens: sign in if needed, choose the permissions (see below) and click **Allow**.

The connection appears in **Settings → AI connections → Connected apps**, where you can disconnect it.

## Claude Code and other CLI clients

1. In Study Tracker, open **Settings → AI connections** and click **New token**. Choose its permissions and copy it; it is shown only once.
2. Run:

```bash
claude mcp add --transport http study-tracker https://<your-study-tracker>/api/mcp \
  --header "Authorization: Bearer <token>"
```

Any MCP client that can send a header works the same way. The same token also works for the [HTTP API](/docs/api).

## Permissions (scopes)

| Scope | Allows |
| --- | --- |
| `read` | Reading subjects, study time, calendar, tests, quizzes, the inbox and stats |
| `write` | Logging, the timer, planning, saving quizzes and marking results |
| `files` | Opening your uploaded files (Claude gets them as images and text), downloads and backups |
| `admin` | Superadmin tools. Only works for superadmins |

New tokens and connections get `read`, `write` and `files` unless you untick some. Tokens created before permissions existed keep `read`, `write` and `files`. A client only **sees** the tools its permissions allow.

## Things to ask

These work as plain sentences in any client:

- *"Use Study Tracker to process task T-12."* (the app gives you this sentence with a **Copy prompt** button; see [Claude inbox](/docs/claude-inbox))
- *"Mark my latest upload."*
- *"Plan my revision for my next test."* (see [Calendar and plans](/docs/calendar-and-plans))
- *"Quiz me on my 3 weakest topics."* (see [Quiz](/docs/quiz))
- *"Start a 25-minute focus session on Physics dynamics."* / *"Stop the timer."*
- *"Log P2 June 2023 question 3(b), kinematics, 3 out of 4, I forgot the units."*
- *"How much did I study this week, and what's my streak?"*

Clients that support MCP **prompts** show these as one-click actions:

<!-- prompts:start -->
| Prompt | What it does |
| --- | --- |
| `process_task` | Mark or extract the task the app gave you a number for (e.g. T-12). |
| `mark_latest_upload` | Find the oldest waiting marking task and mark it. |
| `plan_next_test` | Read the planning context and propose study blocks for review. |
| `quiz_weakest_topic` | Make a short quiz on the weakest topics and save it. |
<!-- prompts:end -->

## Naming things

Subjects can be named by **name, code or id** ("Physics", "9702"), topics by **number or name** within the subject (3, "Dynamics"), papers by **code** ("P4") and inbox tasks by **number** ("T-12"). Times are ISO date-times with an offset, in your own time zone.

## Tools

Every tool calls the same code as the app and the HTTP API, so the same rules apply (a score can't exceed the marks, a topic must belong to its subject, and so on). When a call breaks a rule, the tool returns an error the assistant can read and fix. Tools that delete things are marked **destructive**, so clients ask before using them. File bytes can't come *from* an assistant: uploads happen in the app or over the HTTP API. Files go *to* the assistant as images (PDF pages rendered to PNG) and text.

<!-- tools:start -->
### Subjects

| Tool | Scope | What it does |
| --- | --- | --- |
| `subject_list` | read (read-only) | The user's subjects with how many topics, papers and logged questions each has. Call this first if you don't know them. |
| `subject_get` | read (read-only) | A subject with its topics (numbers and names) and papers (codes). Subjects can be named by name, code or id. |
| `subject_create` | write | Create a subject (name, optional syllabus code, level, colour, target grade and percentage). |
| `subject_update` | write | Change a subject's name, code, level, colour or target. |
| `subject_delete` | write (destructive) | Delete a subject with its topics, papers, tests, blocks and sessions. Refused (409) while it has logged questions unless deleteQuestions is true. Confirm with the user first. |
| `subject_presets` | read (read-only) | Ready-made subjects (Cambridge A Level syllabuses) that subject_setup can add in one go. Most come with their topics, and Physics also with its papers. |
| `subject_setup` | write | Adds several subjects at once: preset keys from subject_presets and/or typed-in subjects. Names the user already has are skipped. This is what the welcome picker calls; it also stops the picker showing again. |
| `subject_catalog` | read (read-only) | Every subject with all its topics and papers in one call. |

### Topics

| Tool | Scope | What it does |
| --- | --- | --- |
| `topic_list` | read (read-only) | A subject's topics in syllabus order, with question counts. |
| `topic_get` | read (read-only) | One topic with its average score, most common mistake and most recent logged questions. Name it by number or name with its subject. |
| `topic_create` | write | Add a topic to a subject. number defaults to the next free number. |
| `topic_add_bracket` | write | Add every topic that Bracket (past papers) has for the subject's syllabus code and the subject does not have yet. Nothing is changed or removed. Needs no Bracket account. Adds none when Bracket does not have the syllabus. |
| `topic_update` | write | Rename or renumber a topic. Its subject cannot change. |
| `topic_delete` | write (destructive) | Delete a topic. Refused (409) while it has logged questions unless deleteQuestions is true. Confirm with the user first. |
| `topic_reorder` | write | Renumber a subject's topics 1..n in the given order (every topic id exactly once). |

### Papers

| Tool | Scope | What it does |
| --- | --- | --- |
| `paper_list` | read (read-only) | Papers (e.g. P1, P2), optionally for one subject. |
| `paper_get` | read (read-only) | One paper. |
| `paper_create` | write | Add a paper (code like "P1" and a name) to a subject. |
| `paper_update` | write | Change a paper's code or name. |
| `paper_delete` | write (destructive) | Delete a paper; its questions keep their data without a paper. Confirm with the user first. |

### Question log

| Tool | Scope | What it does |
| --- | --- | --- |
| `question_list` | read (read-only) | Logged past-paper, test and quiz questions, newest first, with optional filters (subject, topic, paper, mistake, score range). |
| `question_get` | read (read-only) | One logged question. |
| `question_create` | write | Record a past paper question and the score the user got. subjectId accepts a name or code ("Physics", "9702"), topicId a number or name, paperId a code ("P2"). The score can never be higher than the marks. |
| `question_update` | write | Change some fields of a logged question; the rest stay as they are. |
| `question_delete` | write (destructive) | Permanently delete a logged question. Confirm with the user first. |

### Timer

| Tool | Scope | What it does |
| --- | --- | --- |
| `timer_get` | read (read-only) | The user's running timer (if any): mode, current phase, status (running, paused, waiting for the next phase, finished), time left, focused time and pomodoros so far. Times are computed from timestamps. |
| `timer_start` | write | Start a Pomodoro, stopwatch or countdown timer tagged with a subject (and optionally a topic and a calendar study block). Durations come from the user's settings. Fails if a timer is already running. |
| `timer_control` | write | Control the running timer: pause, resume, skip (end the current phase and go to the next) or next (start the next phase when the timer is waiting after a phase ended). |
| `timer_tag` | write | Change the subject, topic, study block or note of the running timer. Changing the subject clears the topic unless you give one. |
| `timer_stop` | write | Stop the running timer and save a study session with the focused time (breaks and pauses excluded) and pomodoros completed. discard: true throws it away instead. |

### Study sessions

| Tool | Scope | What it does |
| --- | --- | --- |
| `session_list` | read (read-only) | Study sessions (timed or added by hand), newest first, optionally filtered by date range, subject, topic or study block. |
| `session_get` | read (read-only) | One study session. |
| `session_create` | write | Add a study session by hand (time studied without the timer). focusedMinutes defaults to the whole span. |
| `session_update` | write | Change a study session's subject, topic, study block, times, focused minutes or note. |
| `session_delete` | write (destructive) | Permanently delete a study session. Confirm with the user first. |

### Calendar

| Tool | Scope | What it does |
| --- | --- | --- |
| `calendar_list` | read (read-only) | Tests and study blocks between two dates. Blocks include their status (PROPOSED, PLANNED, DONE, PARTLY_DONE, SKIPPED) and planned vs actual seconds. |
| `calendar_block_get` | read (read-only) | One study block with its linked study sessions, planned and actual time and status. |
| `calendar_block_create` | write | Plan a study block (subject, optional topic, start, duration). repeatWeeks repeats it weekly. Use plan_propose instead for a whole revision plan the user should review. |
| `calendar_block_update` | write | Move or change a study block, or set its status by hand. Status DONE also logs the planned time that was not timed as a study session, so do not add a session for it as well; changing the status again removes it. scope "following" changes this and later blocks of a weekly series. |
| `calendar_block_delete` | write (destructive) | Delete a study block (or this and later blocks of a series). Linked sessions are kept. Confirm with the user first. |
| `calendar_planned_vs_actual` | read (read-only) | For study blocks that have ended in the last N days: planned vs actually studied seconds, and how many were done, partly done or skipped. |

### Revision plans

| Tool | Scope | What it does |
| --- | --- | --- |
| `plan_get_context` | read (read-only) | Read this before drafting a revision plan: upcoming tests and the papers/topics they cover, weakest topics, study time in the last 14 days, the user's weekly availability, blocks already planned, and every subject's topics. |
| `plan_propose` | write | Save a draft revision plan: a list of proposed study blocks. They show in the app as a draft the user can accept, edit or reject; nothing is added to the calendar until then. Times need an offset (use the user's time zone from plan_get_context). |
| `plan_list` | read (read-only) | Revision plans, newest first, with their blocks. Filter by DRAFT, ACCEPTED or REJECTED. |
| `plan_get` | read (read-only) | One revision plan with its blocks. |
| `plan_accept` | write | Accept a draft plan (all blocks, or only blockIds). Only do this when the user asks you to. |
| `plan_reject` | write (destructive) | Reject a draft plan; its proposed blocks are removed. |

### Tests

| Tool | Scope | What it does |
| --- | --- | --- |
| `test_list` | read (read-only) | Tests (school tests, mocks, real exams, self-set past papers): upcoming ones soonest first, completed ones newest first, with score, percentage and grade. |
| `test_get` | read (read-only) | One test with what it covers, its result and the question logs linked to it. |
| `test_create` | write | Add an upcoming (or past) test with its date, kind, papers and topics covered, maximum marks and optional grade boundaries (in marks). |
| `test_update` | write | Change a test's details. Only the fields you pass change. |
| `test_set_result` | write | Enter a test's result: score (and maxMarks), or fromQuestions: true to add it up from the question logs linked to the test. The test then counts as completed. grade overrides the grade from the boundaries. |
| `test_delete` | write (destructive) | Delete a test. Its question logs are kept but unlinked. Confirm with the user first. |

### Files

| Tool | Scope | What it does |
| --- | --- | --- |
| `file_list` | read (read-only) | The user's uploaded PDFs and images (question papers, mark schemes, answers), newest first. Filter by test, role or kind. |
| `file_get` | read (read-only) | Name, type, size, page count, role and linked test of a file. Use file_get_pages to see its content. |
| `file_get_pages` | files (read-only) | Returns a file's pages as images you can read: PDF pages rendered to PNG (up to 5 pages per call; use from/to for longer files) plus the PDF's text layer when it has one. A photo is returned as it is. |
| `file_download_url` | files (read-only) | A presigned link to download the file directly from storage, valid for 5 minutes. Give it to the user if they ask for the original file. |
| `file_update` | write | Rename a file, change its role (question paper, mark scheme, my answers, other) or the test it belongs to. |
| `file_delete` | files (destructive) | Permanently delete a file from storage. Confirm with the user first. |
| `file_usage` | read (read-only) | Bytes used, the user's quota, the per-file size limit and the number of files. |

### Claude inbox

| Tool | Scope | What it does |
| --- | --- | --- |
| `task_list` | read (read-only) | Tasks the user has put in their Claude inbox. Default "open": waiting or in progress, oldest first. Each task has a number like T-12. |
| `task_counts` | read (read-only) | How many tasks are waiting for Claude or ready for review, and how many revision plans are drafts. |
| `task_read` | read | Start here when the user asks you to process a task (e.g. "T-12"). Returns what to do (howTo), the subject's topics, the test, the files (look at them with file_get_pages) and any typed mark scheme. Marks the task as in progress. |
| `task_create` | write | Put uploaded files in the Claude inbox: MARK_ANSWER, MARK_TEST (with testId) or EXTRACT_QUESTIONS. The files must already be uploaded. |
| `task_fail` | write | Use when you cannot do a task (unreadable photo, wrong file, missing pages). The reason is shown to the user. |
| `task_cancel` | write (destructive) | Take a task out of the inbox. |
| `task_retry` | write | Put a failed, cancelled or reviewed task back in the inbox. |

### Marking

| Tool | Scope | What it does |
| --- | --- | --- |
| `marking_submit` | write | Submit your marking of a task, one item per question: number, topic (or suggestedTopic if none fits), marks available, score, command word, mistake type, feedback, what a full-mark answer needed, confidence 0-1 and whether you used a mark scheme the user gave. Never invent a mark scheme: without one set usedMarkScheme false and say so in the feedback. The result is a draft the user reviews before it is saved. |
| `marking_list_drafts` | read (read-only) | Marking drafts, newest first: pending review, accepted or rejected. |
| `marking_get_draft` | read (read-only) | One marking draft with its items and totals. |
| `marking_update_item` | write | Change one item of a draft that is waiting for review (topic, marks, score, mistake, feedback, or leave it out). |
| `marking_accept` | write | Save the draft's items as question logs (linked to the test and file). Only do this when the user tells you to; normally they review it in the app. |
| `marking_reject` | write (destructive) | Throw a draft away; retry: true puts the task back in the inbox. |

### Quiz

| Tool | Scope | What it does |
| --- | --- | --- |
| `quiz_generation_context` | read (read-only) | Read this before writing a quiz: the weakest topics, every topic of the subject(s), how many bank questions exist per topic, recently wrong answers, and `formatting`: how to write maths (LaTeX), graphs (```graph JSON) and drawings (```svg) in questions. |
| `quiz_create` | write | Save a quiz for the user to take in the app. Put new questions in `questions` (they are added to the bank as generated by Claude) and/or reuse bank questions by id. MCQs: options, correctIndex and an explanation. Long answers: marks and a mark scheme. All question text is Markdown with LaTeX maths, ```graph (JSON) and ```svg figures, as described in quiz_generation_context's `formatting`; a broken graph or drawing is rejected with what to fix. |
| `quiz_save_extracted` | write | For an EXTRACT_QUESTIONS task: save the questions you took from the past paper (with their topic and source page). They go into the bank, a quiz is made from them, and the task is closed. Copy maths as LaTeX, and redraw graphs and diagrams the question needs as ```graph or ```svg blocks (format in quiz_generation_context's `formatting`). |
| `quiz_list` | read (read-only) | The user's quizzes, newest first, with their latest attempt. |
| `quiz_get` | read (read-only) | One quiz with its questions (including answers and mark schemes) and attempts. |
| `quiz_delete` | write (destructive) | Delete a quiz and its attempts. Its questions stay in the bank. Confirm with the user first. |
| `quiz_retry_wrong` | write | Make a quiz from bank questions the user got wrong last time. |
| `quiz_weakest` | write | Make a quiz from existing bank questions on the 3 weakest topics. |
| `quiz_attempt_start` | write | Start an attempt; questions and options are shuffled if the quiz says so. |
| `quiz_attempt_get` | read (read-only) | An attempt with its questions in order and the answers so far (marks, explanations and mark schemes once revealed). |
| `quiz_attempt_list` | read (read-only) | Quiz attempts, newest first, with scores. |
| `quiz_answer` | write | Answer one question of an attempt. MCQ (choice = index as shown) is marked at once; long answers (text and/or a photo) are marked by Claude after the attempt is submitted. |
| `quiz_attempt_submit` | write | Finish an attempt: MCQ results go into topic stats (source: quiz) and long answers go to the Claude inbox for marking. |
| `quiz_question_list` | read (read-only) | Questions in the quiz bank, filtered by subject, topic, type or origin. |
| `quiz_question_get` | read (read-only) | One question from the quiz bank. |
| `quiz_question_create` | write | Add one question to the quiz bank. |
| `quiz_question_update` | write | Change a bank question. Only the fields you pass change. |
| `quiz_question_delete` | write (destructive) | Delete a bank question (archived if it has been answered). Confirm with the user first. |

### Stats

| Tool | Scope | What it does |
| --- | --- | --- |
| `stats_questions` | read (read-only) | Average score (marks gained / marks available), questions this week (in the user's time zone), per-topic or per-subject averages and the 5 weakest topics with at least 3 questions. source filters to past papers, tests or quizzes. |
| `stats_insights` | read (read-only) | Weekly score trend (12 weeks), mistake breakdown, scores by command word and paper, practice streak, topics not practised for 3+ weeks and topics improving or slipping. source filters to past papers, tests or quizzes. |
| `stats_study` | read (read-only) | Study time today and this week against the daily goal, the study streak (a day with a timed session or a logged question), and time per subject, topic, day and week. Times in seconds. |
| `stats_study_vs_results` | read (read-only) | For each completed test: minutes studied on its subject in the 14 days before it, next to the percentage and grade. |
| `stats_today` | read (read-only) | Seconds studied today and this week, the daily goal, percentages and the streak. |
| `stats_tests` | read (read-only) | Completed tests' percentages over time per subject, with each subject's target grade and percentage. |

### Settings

| Tool | Scope | What it does |
| --- | --- | --- |
| `settings_get` | read (read-only) | The user's timer durations (Pomodoro work/short/long break, work periods before a long break, auto-start), countdown default, sound and daily study goal in minutes. |
| `settings_update` | write | Change timer durations, auto-start, sound or the daily study goal. Only the fields you pass are changed. |
| `settings_availability_get` | read (read-only) | The user's weekly free-time windows (weekday 0 = Sunday, HH:MM in their time zone), used for revision plans. |
| `settings_availability_set` | write | Replace the user's weekly free-time windows. |
| `settings_calendar_feed` | read (read-only) | Whether the private iCal feed is turned on. |
| `settings_calendar_feed_disable` | write (destructive) | Turn off the private iCal feed. |
| `settings_bracket_get` | read (read-only) | Whether the user's Bracket account (past papers) is connected, when it was last copied, how many questions came from it, and any problem. |
| `settings_bracket_disconnect` | write (destructive) | Forget the Bracket API key. Questions that were copied stay in the log. Confirm with the user first. |
| `settings_recall_get` | read (read-only) | Whether the user's Recall account (flashcards) is connected, which subject each Recall folder is logged under, when it was last read, and any problem. |
| `settings_recall_folders` | write | Choose the subject that time in a Recall folder is logged under, or null to not log it. Sessions already logged stay as they are. |
| `settings_recall_disconnect` | write (destructive) | Forget the Recall API token. Sessions that were logged stay. Confirm with the user first. |

### Data

| Tool | Scope | What it does |
| --- | --- | --- |
| `data_import_csv` | write | Import question-log rows in the export format. Bad rows are skipped and listed; exact duplicates are ignored. |
| `data_export_csv` | read (read-only) | The question log as CSV in the import format. |
| `data_bracket_sync` | write | Copy new and changed scores from the connected Bracket account into the question log now. This also happens by itself, at most once an hour, when the user opens the question log or Progress. |
| `data_recall_sync` | write | Log new flashcard time from the connected Recall account as study sessions now. This also happens by itself, at most every 10 minutes, when the user opens Today, the timer or Progress. A session counts as finished 10 minutes after its last card. |

### Docs

| Tool | Scope | What it does |
| --- | --- | --- |
| `docs_read` | read (read-only) | Read a Study Tracker docs page. Pages: index, getting-started, timer, calendar-and-plans, tests, claude-inbox, quiz, files, offline, logging-questions, bracket, recall, subjects-topics-papers, dashboard-and-insights, import-export, mcp, api, account, superadmin, self-hosting. Leave out page for the list. |

### Superadmin

| Tool | Scope | What it does |
| --- | --- | --- |
| `admin_user_list` | admin (read-only) | Superadmin: every user with role, status and counts (never their study data). |
| `admin_user_create` | admin | Superadmin: add a user with a temporary password (optionally with the starting subjects). |
| `admin_user_update` | admin | Superadmin: rename, change role, disable/enable or reset the password. Disabling or resetting signs the user out everywhere. |
| `admin_user_delete` | admin (destructive) | Superadmin: delete a user with all their data and files. Cannot be undone. Confirm first. |
| `admin_user_sign_out` | admin | Superadmin: end every session and revoke every token of a user. |
| `admin_storage` | admin (read-only) | Superadmin: storage used per user and in total, quotas, limits and whether the bucket is reachable. |
| `admin_activity` | admin (read-only) | Superadmin: Claude inbox tasks by status and study time across the app (counts only). |
| `admin_storage_limits` | admin | Superadmin: set the per-file size limit and the default per-user quota (MB). |
| `admin_user_quota` | admin | Superadmin: set one user's storage quota in MB, or null for the default. |
<!-- tools:end -->

## Resources

Each docs page is also an MCP resource at `docs://study-tracker/<page>`, e.g. `docs://study-tracker/claude-inbox`.

## Security

- Personal access tokens start with `stp_`. OAuth access tokens (`sto_`) last 1 hour and are refreshed with a refresh token (`str_`) that lasts 30 days, changes on every use and keeps the permissions you granted.
- Only a hash of each token is stored.
- Revoke a token or disconnect an app any time in **Settings → AI connections**. Being disabled by a superadmin, or a superadmin setting your password, revokes them all.

## How OAuth works (for client developers)

| Endpoint | Purpose |
| --- | --- |
| `GET /.well-known/oauth-protected-resource` | Protected resource metadata (RFC 9728) for `/api/mcp` |
| `GET /.well-known/oauth-authorization-server` | Authorization server metadata (RFC 8414) |
| `POST /oauth/register` | Dynamic client registration (RFC 7591). Public clients only; redirect URIs must be https, or http on localhost |
| `GET /oauth/authorize` | Sign-in and consent page. Authorization code flow with PKCE `S256` (required) |
| `POST /oauth/token` | `authorization_code` and `refresh_token` grants |
| `POST /oauth/revoke` | Token revocation (RFC 7009) |

Scopes: `read`, `write`, `files`, `admin` (space-separated). A request without a scope, or with the old `mcp` scope, gets `read write files`. A request to `/api/mcp` without a valid token gets `401` with a `WWW-Authenticate` header pointing at the resource metadata.
