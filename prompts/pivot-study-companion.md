# Prompt: Pivot Study Tracker into a study companion

You are extending an existing app in this repository: **Study Tracker**, a multi-user Next.js 16 (App Router) + TypeScript app. It uses PostgreSQL with Prisma, shadcn/ui on Tailwind 4, Zod and Recharts. It is deployed from GitHub to Orchard with the repo's Dockerfile.

It already has:

- email/password accounts with a superadmin role and an admin dashboard
- per-user time zones
- a question log (past paper questions with marks, topic, mistake type), with topic stats, a dashboard and insights
- CSV import/export
- public docs at `/docs`, plus `/llms.txt`
- an MCP server at `/api/mcp` with OAuth (for claude.ai connectors) and personal access tokens

Read `README.md`, `docs/`, `prisma/schema.prisma`, `src/server/data.ts` and `src/server/mcp.ts` before you change anything. Also read `AGENTS.md`: this Next.js version differs from what you know, so check `node_modules/next/dist/docs/` before using an API.

## Goal

Turn the app from a question log into a **study companion**. Its main jobs:

1. **Track time studied**, with a built-in Pomodoro timer, a plain stopwatch and a countdown timer.
2. **Plan**: a calendar of tests and study blocks, with revision plans drafted by Claude.
3. **Practise**: quizzes with multiple-choice and long-answer questions.
4. **Mark work with Claude**: upload a photo or PDF of a past paper answer, get marks, and have them saved and categorised automatically.
5. **Track tests and progress**: results over time, with the test PDFs kept for revision.

**Everything must be reachable from the HTTP API and the MCP server**, not only from the UI.

Keep the existing look: calm, light grey background, one blue accent, shadcn defaults, works on a laptop and a phone.

## Hard constraints

- **The app never calls an AI model itself.** The user has a Claude subscription but no Anthropic API key, and a web app cannot use a claude.ai subscription. All AI work happens in Claude (claude.ai, Claude Desktop or Claude Code), which reads from and writes to the app through MCP. Do not add the Anthropic SDK or an `ANTHROPIC_API_KEY`.
- **Keep everything that exists**: accounts, superadmin, time zones, question log, topic stats, insights, CSV, docs, MCP and OAuth. Migrations must keep existing data.
- **The question log and CSV become secondary.** Keep them working, but move them out of the main navigation (see Navigation).
- **No Recall integration** in this version.
- Every user sees only their own data. Every new query goes through user-scoped service functions, like `src/server/data.ts` today.

## 1. Study timer

- **Three modes:**
  - **Pomodoro**: work, short break and long break, with a set number of work periods before the long break. All durations are user settings, defaulting to 25/5/15 minutes and 4 work periods. Optionally auto-start the next phase.
  - **Stopwatch**: counts up.
  - **Countdown timer**: set a duration.
- **The timer lives on the server.** A user has at most one active timer, stored in the database as start time, pauses and mode settings. The current phase and remaining time are *computed from timestamps*; nothing ticks on the server. The timer survives a page refresh, and can be started on one device and stopped on another.
- **Tags:** a session is tagged with a **subject and optionally a topic**, and optionally with the calendar study block it fulfils. The tag can be changed while the timer runs.
- **Ending a session** saves a `StudySession`: subject, topic, mode, start, end, focused seconds (breaks and pauses excluded), number of pomodoros completed, optional note and optional study block. Sessions can also be added or edited by hand.
- **Mini-player:** a compact timer bar stays visible on every page while a timer runs (desktop sidebar or top bar, and above the mobile bottom nav). It has pause/resume and stop.
- **Phase-end alerts:** a sound plus a browser notification when permission is given. Be honest in the docs about mobile limits: on iOS, notifications need the installed PWA, and a closed tab cannot ring.
- **Daily study goal** in minutes, set by the user. Show progress today and this week.
- **Stats:** time per subject, topic, day and week; a streak where a study day means at least one timed session or one logged question; planned vs actual time.

## 2. Calendar and planning

- **Views:** month, week and agenda. Phone layout defaults to agenda.
- **Two kinds of event:**
  - **Test**: title, subject, papers and topics covered, date/time, location, kind (school test, mock, real exam, self-set past paper), notes. A test moves from *upcoming* to *completed* when its result is added (see section 3).
  - **Study block**: subject and optional topic, start and duration, notes, optional weekly repeat. Status is *planned*, *done*, *partly done* or *skipped*, worked out from the timed sessions linked to it (or set by hand). It can also be *proposed*, for a block Claude suggested and the user has not accepted yet.
- **Planned vs actual** for every past block.
- **Countdowns** to the next tests on the home screen.
- **Claude revision plans, via MCP:** Claude reads a planning context:
  - upcoming tests and what they cover
  - weak topics
  - recent study time
  - the user's availability preferences, i.e. weekly free time windows set in Settings

  Claude then writes **proposed** study blocks. The app shows them as a reviewable draft, and the user can accept all, edit or reject them.
- **Private iCal feed:** a read-only URL with a secret token, so the calendar can be shown in Apple/Google Calendar. The token can be regenerated in Settings.

## 3. Tests and results

- A **test** has: date, subject, kind, maximum marks, score, percentage, optional grade (with optional grade boundaries per test), notes, and attached files (question paper, mark scheme, my answers).
- **Individual questions** of a test are question logs linked to the test (`testId` on the existing question log). Topic stats and test results therefore come from the same data. A test's total can be entered directly, or added up from its questions.
- **Progress page:**
  - test percentage over time per subject, with an optional target grade line (one y-axis only)
  - topic mastery
  - study time against results
  - the existing insights (trend, mistakes, command words, papers, stale topics, improving/slipping)

## 4. Files (S3-compatible storage)

- **Storage:** an S3-compatible bucket (Cloudflare R2 in production, MinIO in docker-compose for local development).
  - Env vars: `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
  - Uploads go straight from the browser with presigned URLs. The server records metadata only after the upload is confirmed.
- **Supported files:** PDFs and images (JPEG, PNG, HEIC converted to JPEG). Each file belongs to one user and can be linked to a test, a question log, a quiz question or a marking task.
- **Viewing:** files are viewed in the app with an inline PDF viewer that shows page thumbnails, and an image viewer. Recently opened files are cached for offline revision (see PWA).
- **Limits:** a per-file size limit (default 25 MB) and a per-user storage quota (default 1 GB), both set by the superadmin. Show usage in Settings and on the admin dashboard.
- **Deleting** a file removes the object from the bucket.
- **Backup:** "Full backup" downloads a ZIP with the CSV data and all files. CSV import stays.

## 5. AI marking and extraction through MCP ("Claude inbox")

This is the core new flow.

1. The user uploads a photo or PDF in the app and chooses what Claude should do:
   - **Mark my answer**: question plus the user's answer, with the mark scheme optional.
   - **Extract questions**: turn a past paper into quiz questions.
   - **Mark a whole test**: several pages, split into questions.
2. This creates a **task** in a "Claude inbox" with the status *waiting for Claude*. The task screen shows a **Copy prompt for Claude** button. It copies a short instruction such as "Use Study Tracker to process task T-123", plus the connector set-up link if no MCP connection exists yet.
3. In Claude, MCP tools let Claude:
   - list pending tasks
   - read a task and its files
   - **receive the images**: MCP tool results include image content blocks, and PDF pages are rendered to PNG on the server, with a page range argument and extracted text when available
   - submit the result
4. **Marking results** are saved per question, with:
   - question number, subject, topic (and a suggested new topic if none fits)
   - marks available and score
   - command word, mistake type
   - feedback, and what a full-mark answer needed
   - confidence, and whether a mark scheme was used

   They arrive as a **draft needing review**. The user accepts or edits them in the app, and only then do they become question logs, linked to the test and file. Claude must never invent a mark scheme silently: if none was given, it says so in the feedback.
5. **Extraction results** become quiz questions in the bank, linked to their source file and page.
6. Also add **MCP prompts**, such as "Mark my latest upload", "Quiz me on my weakest topic" and "Plan my revision for my next test", so the flows are one click in clients that support prompts. Document the plain-language phrases for clients that don't.

## 6. Quiz

- **Question bank:**
  - MCQs: single answer, optional explanation.
  - Long-answer questions: marks, mark scheme or model answer.
  - Each question has subject, topic, difficulty, an optional image (a file) and a source: *generated by Claude*, *extracted from file X page N*, or *written/edited by the user*. The user can edit any question.
- **Generation:** quizzes are generated by Claude through MCP. The user picks or asks for subject, topics (for example "my 3 weakest"), number and type of questions, and difficulty. Claude reads stats and the syllabus topics, then saves the quiz.
- **Taking a quiz:**
  - optional time limit; shuffle questions and options
  - MCQs are marked instantly in the app
  - long answers are typed in, or uploaded as a photo of handwriting; the attempt waits in the Claude inbox to be marked against the mark scheme
- **Results:** results feed topic stats, but are kept apart from past-paper results so stats can be filtered by source (past paper, test, quiz).
- **Practice shortcuts:** "Retry questions I got wrong" and "Quick quiz on weakest topics", built from existing bank questions without needing Claude.

## 7. Home ("Today") and navigation

- **Today:** today's study blocks and timer start buttons, study time today and this week against the goal, next tests with countdowns, pending Claude inbox items and drafts to review, weakest topics, and recent test results.
- **Desktop sidebar:** Today, Timer, Calendar, Tests, Quiz, Progress, Files, and a **More** group with Question log, Subjects & topics, Data (import/export).
- **Phone bottom nav:** Today, Timer, Calendar, Quiz, More. Everything else lives under More.
- Keep the profile card menu: Insights moves into Progress, then Settings, AI connections, Docs, Superadmin and Theme. Settings gains timer defaults, daily goal, availability windows, the iCal feed and storage usage.

## 8. API and MCP must reach everything

- **One service layer:** every feature is written as user-scoped service functions first (like `src/server/data.ts`). The UI, the REST API and the MCP tools all call the same functions, so the rules are identical everywhere.
- **REST:** routes under `/api` for every entity and action: timer control, sessions, calendar events and plans, tests, files (presigned upload, confirm, download URL, delete), tasks, marking drafts (accept/edit/reject), quizzes, attempts, settings, stats, progress, and superadmin actions. Publish an **OpenAPI document** at `/api/openapi.json`, generated from the Zod schemas, and link it from the docs. Keep the existing error format `{ error, fields? }`.
- **MCP:** a tool for every service function that makes sense to an assistant, grouped clearly:
  - `timer_*`, `session_*`, `calendar_*`, `plan_*`, `test_*`, `file_*`, `task_*`, `marking_*`, `quiz_*`, `question_*`, `subject_*`/`topic_*`, `stats_*`, `settings_*`
  - `admin_*`, only for superadmin tokens

  Add accurate descriptions and annotations (read-only, destructive), and resources for the docs. File bytes cannot come *from* Claude, so uploads are API/UI only. File content goes *to* Claude as images or text.
- **Token scopes:** personal access tokens and OAuth grants get **scopes**: `read`, `write`, `files`, `admin`. The consent screen and the token form show them. Existing tokens keep full non-admin access.
- **Parity test:** an automated test fails if a service function has no API route or MCP tool, unless it is on an explicit allowlist with a reason.

## 9. PWA and offline

- Installable on the phone home screen: web manifest, icons from `assets/icon.svg`, theme colours.
- **Service worker:**
  - caches the app shell and the data for Today, Calendar and the timer
  - caches recently opened PDFs/images
  - shows an offline banner
- **Offline writes:**
  - the timer runs offline from local timestamps
  - creating sessions, question logs and quiz answers offline is queued in IndexedDB and synced on reconnect, each with a client-generated id so replays are idempotent
  - say clearly in the UI what does *not* work offline: Claude inbox, uploads, admin
- **Conflicts:** when the same timer was changed on two devices, the server version wins and the user sees a notice.

## 10. Data model (propose, then build)

Propose the Prisma changes before writing them, including:

- `ActiveTimer`, `StudySession`, `TimerSettings`/user settings
- `CalendarEvent` (tests and study blocks, recurrence), `AvailabilityWindow`
- `Test` (with grade boundaries), `testId` on `QuestionLog`
- `File`
- `AiTask` (kind, status, inputs), `MarkingDraft` / draft items
- `QuizQuestion`, `Quiz`, `QuizAttempt`, `QuizAnswer`
- token scopes, the calendar feed token, storage quota fields

Migrations must be additive and keep existing data. Ask before any destructive change.

## 11. Docs, superadmin, deployment

- **Docs:** update `docs/` and `/llms.txt` for every feature: timer, calendar and plans, tests, files, the Claude inbox with step-by-step examples in claude.ai and Claude Code, quiz, PWA, the API with its OpenAPI link, and the full MCP tool list with scopes.
- **Superadmin:** storage per user and in total, quotas, Claude inbox activity (tasks waiting, done, failed), study time across the app, and S3 health.
- **docker-compose:** add MinIO, with a bucket created on start.
- **README:** document how to set up the Cloudflare R2 bucket and keys as Orchard secrets, the CORS rule the bucket needs for browser uploads, and the new env vars.

## 12. Tests and quality checks

- **Vitest:**
  - Pomodoro phase maths from timestamps (pauses, cycles, long break, phase skipped while the app was closed)
  - focused-time calculation and planned vs actual
  - study streaks with time zones
  - test totals from questions, and grade boundaries
  - MCQ marking
  - offline queue replay (idempotent)
  - scope checks
  - the API/MCP parity test
- **Playwright** (desktop and phone):
  - start the timer, reload, switch device context, stop → a session exists
  - create a test and a study block
  - accept a proposed plan
  - upload a PDF to MinIO and view it
  - take an MCQ quiz
  - full Claude inbox flow, with the test acting as Claude through the MCP tools: create task → fetch images → submit marking → review → question logs and test score updated
  - offline: log a session with the network off, then sync
- Run lint, typecheck, unit and e2e tests. Build the Docker image (with `NODE_ENV=production` set during the build, as Orchard does) and run it with docker-compose plus MinIO. Check the flows above by hand, and look at screenshots on desktop and phone widths.
- Report anything you could not verify, and why.

## How to work

Ask clarifying questions where this prompt is ambiguous. Propose the data model and the navigation (as a short outline) before implementing. Then build in slices that each end in a working app:

1. timer + sessions
2. calendar + tests
3. files
4. Claude inbox + marking
5. quiz
6. PWA
7. API/MCP parity, docs and polish

Commit after each slice. Keep comments for non-obvious logic only.
