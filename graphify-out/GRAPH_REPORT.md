# Graph Report - study  (2026-12-28)

## Corpus Check
- 341 files · ~143,694 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .example 1, .toml 1)

## Summary
- 2171 nodes · 7317 edges · 101 communities (93 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `14203ee0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- progress/page.tsx
- question-dialog.tsx
- services/files.ts
- Button
- marking.ts
- offline-timer.ts
- connections-panel.tsx
- vitest
- csv.ts
- requireUser
- dependencies
- oauth.ts
- login/route.ts
- timer-provider.tsx
- users-table.tsx
- package.json
- tests/[id]/page.tsx
- "User"
- services/calendar.ts
- auth.ts
- charts.tsx
- profile-menu.tsx
- grades.ts
- api
- getBaseUrl
- lib/study.ts
- ApiError
- next
- api.ts
- db.ts
- services/quiz.ts
- react
- data.ts
- Routes
- zod
- command.tsx
- timer-panel.tsx
- components.json
- tests.ts
- scopes.ts
- validation.ts
- offline/page.tsx
- Tools
- compilerOptions
- docs.ts
- Prompt: Pivot Study Tracker into a study companion
- auth.ts
- stats.ts
- offline-timer.ts
- next
- quiz-figures.ts
- quiz-markdown.tsx
- scripts
- Study Tracker
- (app)/page.tsx
- helpers.ts
- app-shell.tsx
- event-sheet.tsx
- services/timer.ts
- (app)/layout.tsx
- AI assistants (MCP)
- quiz-taker.tsx
- Quiz
- upload-client.ts
- [...path]/route.ts
- toggle-group.tsx
- app
- Study timer
- question-dialog.tsx
- db
- minio
- Claude inbox
- Deploying on Orchard
- Your account
- Progress and insights
- Getting started
- Subjects, topics and papers
- Superadmin
- sw.js
- minio-init
- Question log
- Self-hosting
- Tests and results
- scripts/tsconfig.json
- environment
- Calendar and revision plans
- Import and export (CSV)
- Study Tracker
- services
- healthcheck
- Files
- Offline and the app
- depends_on
- CLAUDE.md
- AGENTS.md
- docker-entrypoint.sh
- new-migration.sh
- .claude/CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `Button()` - 132 edges
2. `ApiError` - 124 edges
3. `api()` - 107 edges
4. `next` - 105 edges
5. `react` - 81 edges
6. `Input()` - 55 edges
7. `requireUser()` - 53 edges
8. `lucide-react` - 53 edges
9. `server-only` - 52 edges
10. `db` - 51 edges

## Surprising Connections (you probably didn't know these)
- `10. Data model (propose, then build)` --references--> `CalendarEvent`  [INFERRED]
  prompts/pivot-study-companion.md → src/lib/calendar-ui.ts
- `ctx()` --calls--> `effectiveScopes()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/lib/scopes.ts
- `op()` --calls--> `defineOp()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/server/ops/types.ts
- `createPaper()` --calls--> `ApiError`  [EXTRACTED]
  src/server/data.ts → src/server/api.ts
- `adminSetUserQuota()` --calls--> `ApiError`  [EXTRACTED]
  src/server/services/admin-storage.ts → src/server/api.ts

## Import Cycles
- None detected.

## Communities (101 total, 8 thin omitted)

### Community 0 - "progress/page.tsx"
Cohesion: 0.14
Nodes (27): NotFound(), metadata, ProgressPage(), VIEWS, metadata, QuestionsPage(), BracketAutoSync(), EmptyState() (+19 more)

### Community 1 - "question-dialog.tsx"
Cohesion: 0.10
Nodes (43): sonner, metadata, SettingsPage(), AdminExtras(), Stat(), FilePicker(), Kind, KINDS (+35 more)

### Community 2 - "services/files.ts"
Cohesion: 0.08
Nodes (53): storageLimitsSchema, userQuotaSchema, ALLOWED_MIME_TYPES, fileListSchema, filePagesSchema, fileUpdateSchema, MAX_PAGES_PER_CALL, uploadCreateSchema (+45 more)

### Community 3 - "Button"
Cohesion: 0.17
Nodes (20): ConfirmDialog(), BoundariesEditor(), save(), NewTestButton(), TestHeaderActions(), TestResultForm(), save(), AlertDialog() (+12 more)

### Community 4 - "marking.ts"
Cohesion: 0.09
Nodes (40): refineFigures(), id(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingItemSchema, markingSubmitSchema (+32 more)

### Community 5 - "offline-timer.ts"
Cohesion: 0.30
Nodes (10): ActionResult, labels(), offline(), offlineAware(), OfflineContext, online(), withState(), isNetworkError() (+2 more)

### Community 6 - "connections-panel.tsx"
Cohesion: 0.13
Nodes (38): lucide-react, BankPage(), metadata, DocsLayout(), CatalogContext, useCatalog(), DocsNav(), hrefFor() (+30 more)

### Community 7 - "vitest"
Cohesion: 0.14
Nodes (9): SubjectsManager(), SessionRow, SessionsList(), DropdownMenu(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuTrigger(), FALLBACK_SUBJECT_COLOURS (+1 more)

### Community 8 - "csv.ts"
Cohesion: 0.09
Nodes (27): papaparse@^5.7.1, papaparse, POST, createdAtSchema, CSV_COLUMNS, CsvColumn, CsvRow, describe() (+19 more)

### Community 9 - "requireUser"
Cohesion: 0.11
Nodes (30): CalendarPage(), metadata, metadata, PlanPage(), FilePage(), metadata, metadata, TaskPage() (+22 more)

### Community 10 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, aws4fetch@^1.0.20, cn@^0.5.2, fflate@^0.8.3, @hookform/resolvers@^7.0.9, lucide-react@^1.83.0, @modelcontextprotocol/sdk@^1.32.2, next@16.4.6 (+21 more)

### Community 11 - "oauth.ts"
Cohesion: 0.14
Nodes (21): RFC-6749, RFC-7009, RFC-7591, GET, POST, POST(), POST(), POST() (+13 more)

### Community 12 - "login/route.ts"
Cohesion: 0.09
Nodes (32): @modelcontextprotocol/sdk, vitest, hasScope(), buildMcpServer(), MCP_INSTRUCTIONS, ok(), registerPrompts(), run() (+24 more)

### Community 13 - "timer-provider.tsx"
Cohesion: 0.20
Nodes (14): OfflineTimerAction, alertText(), StartInput, TimerApi, TimerContext, TimerProvider(), onStart(), notificationsSupported() (+6 more)

### Community 14 - "users-table.tsx"
Cohesion: 0.20
Nodes (31): AdminUserRow, CreateUserDialog(), Pending, SetPasswordDialog(), BlockDialog(), save(), EventDialog(), AskClaudeButton() (+23 more)

### Community 15 - "package.json"
Cohesion: 0.08
Nodes (33): eslintConfig, devDependencies, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, @playwright/test@^1.65.1, prisma@^6.19.3, tailwindcss@4.3.3 (+25 more)

### Community 16 - "tests/[id]/page.tsx"
Cohesion: 0.15
Nodes (32): ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, metadata, TestPage(), StorageAdmin() (+24 more)

### Community 17 - ""User""
Cohesion: 0.05
Nodes (70): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+62 more)

### Community 18 - "services/calendar.ts"
Cohesion: 0.10
Nodes (33): RFC-5545, @prisma/client, dynamic, GET(), missingBlockTime(), doneClientId(), logDoneBlocks(), unlogDoneBlocks() (+25 more)

### Community 19 - "auth.ts"
Cohesion: 0.09
Nodes (28): server-only, POST, POST(), dynamic, Ctx, Ctx, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS (+20 more)

### Community 20 - "charts.tsx"
Cohesion: 0.17
Nodes (16): Amount(), GoalSummary(), TodayProgress, Axis(), BarPoint, Bars(), edge(), Grow() (+8 more)

### Community 21 - "profile-menu.tsx"
Cohesion: 0.24
Nodes (8): next-themes@^0.4.6, next-themes, metadata, RootLayout(), viewport, PwaRegister(), ThemeProvider(), Toaster()

### Community 22 - "grades.ts"
Cohesion: 0.21
Nodes (22): CalendarView(), navigate(), step(), EventChip(), rangeFor(), View, Plan, PlanReview() (+14 more)

### Community 23 - "api"
Cohesion: 0.06
Nodes (34): LoginForm(), onSubmit(), LoginPage(), metadata, metadata, OfflinePage(), saveLimits(), saveUser() (+26 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.10
Nodes (21): RFC-8414, DELETE, dynamic, GET, handle(), POST, RFC-9728, dynamic (+13 more)

### Community 25 - "lib/study.ts"
Cohesion: 0.13
Nodes (30): metadata, TimerPage(), BlockOption, pad(), toDateInput(), BLOCK_DONE_RATIO, BlockStatus, blockStatus() (+22 more)

### Community 26 - "ApiError"
Cohesion: 0.26
Nodes (12): ApiError, Plain, resolvePaper(), resolveRefs(), resolveSubject(), resolveTask(), resolveTopic(), topicById() (+4 more)

### Community 27 - "next"
Cohesion: 0.19
Nodes (18): FilesPage(), metadata, metadata, NewTaskPage(), FileList(), FileRow, FileOption, PlannedVsActual() (+10 more)

### Community 28 - "api.ts"
Cohesion: 0.16
Nodes (17): GET, PATCH, Ctx, DELETE, POST, fieldErrors(), profileSchema, Handler (+9 more)

### Community 29 - "db.ts"
Cohesion: 0.17
Nodes (20): db, main(), nameFromEmail(), DELETE, POST, DELETE, DUMMY_HASH, hashPassword() (+12 more)

### Community 30 - "services/quiz.ts"
Cohesion: 0.08
Nodes (48): AttemptPage(), metadata, BankQuestion, attemptTotals(), buildAttemptOrder(), displayedToOriginal(), markMcq(), OrderEntry (+40 more)

### Community 31 - "react"
Cohesion: 0.11
Nodes (10): cn, radix-ui, react, CopyPrompt(), InputGroupButton(), inputGroupButtonVariants, InputGroupInput(), InputGroupTextarea() (+2 more)

### Community 32 - "data.ts"
Cohesion: 0.07
Nodes (41): metadata, SubjectsPage(), metadata, TopicsPage(), dynamic, metadata, WelcomePage(), Tabs() (+33 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "zod"
Cohesion: 0.13
Nodes (26): zod, clientId, dateTime(), optionalDateTime(), optionalText(), qBool, qInt(), subjectRef (+18 more)

### Community 35 - "command.tsx"
Cohesion: 0.19
Nodes (17): cmdk@^1.1.1, cmdk, TimeZonePicker(), TopicCombobox(), Command(), CommandEmpty(), CommandGroup(), CommandInput() (+9 more)

### Community 36 - "timer-panel.tsx"
Cohesion: 0.13
Nodes (22): ClockDigits(), MiniPlayer(), useTimer(), computeTimerState(), advance(), formatClock(), MODE_LABELS, ms() (+14 more)

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "tests.ts"
Cohesion: 0.09
Nodes (36): GradeBoundary, gradeFor(), parseBoundaries(), TEST_KINDS, TestKindValue, TestLike, testTotals(), availabilitySchema (+28 more)

### Community 39 - "scopes.ts"
Cohesion: 0.16
Nodes (19): POST(), AuthorizePage(), dynamic, metadata, DEFAULT_SCOPES, effectiveScopes(), isScope(), normaliseScopes() (+11 more)

### Community 40 - "validation.ts"
Cohesion: 0.08
Nodes (24): adminUserCreateSchema, adminUserUpdateSchema, colour, emailSchema, loginSchema, optionalPercent, paperUpdateSchema, passwordSchema (+16 more)

### Community 41 - "offline/page.tsx"
Cohesion: 0.32
Nodes (3): clamp(), Field, Strips()

### Community 42 - "Tools"
Cohesion: 0.11
Nodes (19): Calendar, Claude inbox, Data, Docs, Files, Marking, Papers, Question log (+11 more)

### Community 43 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 44 - "docs.ts"
Cohesion: 0.10
Nodes (23): cell(), flags(), GROUPS, prompts, routes, tools, GET(), DocsHome() (+15 more)

### Community 45 - "Prompt: Pivot Study Tracker into a study companion"
Cohesion: 0.12
Nodes (16): 10. Data model (propose, then build), 11. Docs, superadmin, deployment, 12. Tests and quality checks, 1. Study timer, 2. Calendar and planning, 3. Tests and results, 4. Files (S3-compatible storage), 5. AI marking and extraction through MCP ("Claude inbox") (+8 more)

### Community 46 - "auth.ts"
Cohesion: 0.09
Nodes (37): BRACKET_KEY, BracketAnswer, bracketConnectSchema, bracketMeSchema, bracketPageSchema, changesTo(), clientIdOf(), entryFrom() (+29 more)

### Community 47 - "stats.ts"
Cohesion: 0.08
Nodes (37): DraftItem, FormValues, QuestionDialogApi, Logged, MistakeTypeValue, WEAK_TOPIC_COUNT, ExportData, addDays() (+29 more)

### Community 48 - "offline-timer.ts"
Cohesion: 0.17
Nodes (15): send(), SyncManager(), notifyQueueChanged(), queueStore(), requestSync(), run(), SYNC_EVENT, enqueue() (+7 more)

### Community 49 - "next"
Cohesion: 0.10
Nodes (16): nextConfig, next, DataPage(), metadata, AppearancePanel(), MODES, Avatar(), initials() (+8 more)

### Community 50 - "quiz-figures.ts"
Cohesion: 0.13
Nodes (23): axis, checkFigures(), CompiledExpression, compileExpression(), expr(), power(), primary(), term() (+15 more)

### Community 52 - "quiz-markdown.tsx"
Cohesion: 0.13
Nodes (20): katex@^0.19.1, rehype-katex@^7.0.1, remark-math@^6.0.0, katex, rehype-katex, remark-math, COLOURS, FigureError() (+12 more)

### Community 54 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:seed, db:deploy, db:migrate, db:seed, dev, docs:gen (+7 more)

### Community 55 - "Study Tracker"
Cohesion: 0.13
Nodes (14): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+6 more)

### Community 56 - "(app)/page.tsx"
Cohesion: 0.17
Nodes (22): metadata, TodayPage(), metadata, Row(), TestsPage(), metadata, TopicDetailPage(), TestsSection() (+14 more)

### Community 57 - "helpers.ts"
Cohesion: 0.19
Nodes (8): port, @playwright/test, ADMIN_EMAIL, ADMIN_PASSWORD, createToken(), expectToday(), login(), mcpCall()

### Community 58 - "app-shell.tsx"
Cohesion: 0.16
Nodes (15): AppShell(), find(), HIT_ICONS, MORE, PAGES, SETTINGS, ShellFeatures, WITH_TIMER_BUTTON (+7 more)

### Community 59 - "event-sheet.tsx"
Cohesion: 0.40
Nodes (4): Bracket, Connecting, What is copied, When

### Community 60 - "services/timer.ts"
Cohesion: 0.21
Nodes (21): SettingsInput, allowedEvents(), replaceDoneTime(), assertStudyBlock(), assertSubjectTopic(), isUniqueViolation(), createSession(), DEFAULT_SETTINGS (+13 more)

### Community 61 - "(app)/layout.tsx"
Cohesion: 0.23
Nodes (11): @las-vejas/field@^0.3.0, @las-vejas/field, AppLayout(), dynamic, CatalogProvider(), ClaudeContext, ClaudeStatusProvider(), UserProvider() (+3 more)

### Community 62 - "AI assistants (MCP)"
Cohesion: 0.18
Nodes (10): AI assistants (MCP), claude.ai and Claude Desktop, Claude Code and other CLI clients, How OAuth works (for client developers), Naming things, Permissions (scopes), Resources, Security (+2 more)

### Community 63 - "quiz-taker.tsx"
Cohesion: 0.22
Nodes (12): onSubmit(), PracticeButtons(), make(), Attempt, AttemptQuestion, OptionList(), saveAnswer(), save() (+4 more)

### Community 64 - "Quiz"
Cohesion: 0.18
Nodes (10): Drawings, Formatting, maths, graphs and drawings, Getting quizzes, Graphs, Maths, Quiz, Results and stats, Taking a quiz (+2 more)

### Community 65 - "upload-client.ts"
Cohesion: 0.25
Nodes (9): heic2any@^0.0.4, heic2any, isHeic(), prepareFile(), put(), toJpeg(), UploadedFile, uploadFile() (+1 more)

### Community 66 - "[...path]/route.ts"
Cohesion: 0.29
Nodes (6): DELETE, dynamic, GET, PATCH, POST, PUT

### Community 67 - "toggle-group.tsx"
Cohesion: 0.33
Nodes (6): class-variance-authority@^0.7.1, class-variance-authority, ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 69 - "app"
Cohesion: 0.29
Nodes (7): build, env_file, ports, restart, context, secrets, app

### Community 70 - "Study timer"
Cohesion: 0.20
Nodes (9): Alerts, Daily goal and streak, Modes, Offline, Sessions, Stats, Study timer, Tags (+1 more)

### Community 71 - "question-dialog.tsx"
Cohesion: 0.14
Nodes (37): @hookform/resolvers, react-hook-form, Defaults, emptyValues(), QuestionDialogContext, QuestionForm(), readLastUsed(), TextField() (+29 more)

### Community 72 - "db"
Cohesion: 0.22
Nodes (9): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+1 more)

### Community 73 - "minio"
Cohesion: 0.22
Nodes (9): MINIO_ROOT_PASSWORD, MINIO_ROOT_USER, command, environment, image, ports, restart, volumes (+1 more)

### Community 74 - "Claude inbox"
Cohesion: 0.22
Nodes (8): Claude inbox, If Claude can't do it, Mark schemes, Step by step (claude.ai or Claude Desktop), Step by step (Claude Code), What Claude can do, What each result contains, Without the copy button

### Community 75 - "Deploying on Orchard"
Cohesion: 0.22
Nodes (9): 1. Create the GitHub repository, 2. Connect GitHub to Orchard, 3. Create the PostgreSQL database, 4. Create the deployment, 5. Set the environment variables, 5b. File storage on Cloudflare R2, 6. Deploy and expose it, 7. Migrations after changes (+1 more)

### Community 77 - "Your account"
Cohesion: 0.25
Nodes (7): AI connections, Devices, Password, Privacy, Profile, Study settings, Your account

### Community 78 - "Progress and insights"
Cohesion: 0.25
Nodes (7): How averages are calculated, Insights, Progress and insights, Study time, Tests, Topic mastery, Topic page

### Community 79 - "Getting started"
Cohesion: 0.25
Nodes (7): 1. Sign in, 2. Set up your study, 3. Study, 4. Connect Claude, 5. Install it on your phone, Getting started, Navigation

### Community 80 - "Subjects, topics and papers"
Cohesion: 0.25
Nodes (7): Adding many topics at once, Papers, Picking your subjects on first sign-in, Starting subjects, Subjects, Subjects, topics and papers, Topics

### Community 81 - "Superadmin"
Cohesion: 0.25
Nodes (7): API and MCP, Dashboard, Managing users, Privacy, Storage limits, Superadmin, The first superadmin

### Community 82 - "sw.js"
Cohesion: 0.29
Nodes (6): cacheFirst(), DATA_PATHS, FILE_PATHS, OFFLINE_PAGES, PRECACHE, trim()

### Community 85 - "minio-init"
Cohesion: 0.29
Nodes (7): MC_HOST_local, command, depends_on, environment, image, restart, minio-init

### Community 86 - "Question log"
Cohesion: 0.29
Nodes (6): Defaults, Deleting, Fields, Mistake types, Question log, Rules the app enforces

### Community 87 - "Self-hosting"
Cohesion: 0.29
Nodes (6): Behind a proxy, Environment variables, Local development, Self-hosting, Start-up, Upgrading from the single-user version

### Community 88 - "Tests and results"
Cohesion: 0.29
Nodes (6): Adding a test, Files, Progress, Questions of a test, Results, Tests and results

### Community 89 - "scripts/tsconfig.json"
Cohesion: 0.29
Nodes (6): ../tsconfig.json, compilerOptions, baseUrl, paths, extends, server-only

### Community 90 - "environment"
Cohesion: 0.33
Nodes (6): environment, COOKIE_SECURE, DATABASE_URL, NODE_ENV, S3_ENDPOINT, S3_PUBLIC_ENDPOINT

### Community 91 - "Calendar and revision plans"
Cohesion: 0.33
Nodes (5): Calendar and revision plans, Calendar feed (Apple / Google Calendar), Revision plans drafted by Claude, Study blocks, Tests on the calendar

### Community 92 - "Import and export (CSV)"
Cohesion: 0.33
Nodes (5): Errors, Example, Format, Full backup, Import and export (CSV)

### Community 93 - "Study Tracker"
Cohesion: 0.33
Nodes (5): Accounts, Claude, without an API key, For developers and AI agents, Study Tracker, What you can do

### Community 94 - "services"
Cohesion: 0.25
Nodes (7): environment, secrets, NODE_AUTH_TOKEN, services, volumes, miniodata, pgdata

### Community 95 - "healthcheck"
Cohesion: 0.40
Nodes (5): healthcheck, interval, retries, test, timeout

### Community 96 - "Files"
Cohesion: 0.40
Nodes (4): Deleting and backups, Files, Uploading, Viewing

### Community 97 - "Offline and the app"
Cohesion: 0.40
Nodes (4): How syncing works, Install it, Offline and the app, What works offline

### Community 98 - "depends_on"
Cohesion: 0.40
Nodes (5): depends_on, condition, db, minio-init, condition

## Knowledge Gaps
- **8 isolated node(s):** `RFC-5545`, `RFC-6749`, `RFC-7009`, `RFC-7591`, `RFC-9728` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 663 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `progress/page.tsx`, `question-dialog.tsx`, `Button`, `connections-panel.tsx`, `vitest`, `csv.ts`, `requireUser`, `dependencies`, `oauth.ts`, `login/route.ts`, `timer-provider.tsx`, `users-table.tsx`, `package.json`, `tests/[id]/page.tsx`, `auth.ts`, `profile-menu.tsx`, `grades.ts`, `api`, `lib/study.ts`, `next`, `api.ts`, `db.ts`, `services/quiz.ts`, `react`, `data.ts`, `timer-panel.tsx`, `scopes.ts`, `docs.ts`, `offline-timer.ts`, `(app)/page.tsx`, `app-shell.tsx`, `(app)/layout.tsx`, `quiz-taker.tsx`, `question-dialog.tsx`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **What connects `RFC-5545`, `RFC-6749`, `RFC-7009` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `progress/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13513513513513514 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `services/files.ts`, `marking.ts`, `csv.ts`, `dependencies`, `login/route.ts`, `package.json`, `tests/[id]/page.tsx`, `services/calendar.ts`, `getBaseUrl`, `api.ts`, `db.ts`, `services/quiz.ts`, `data.ts`, `tests.ts`, `validation.ts`, `auth.ts`, `quiz-figures.ts`, `services/timer.ts`, `question-dialog.tsx`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `question-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1041776837652036 - nodes in this community are weakly interconnected._
- **Why does `ApiError` connect `ApiError` to `services/files.ts`, `marking.ts`, `csv.ts`, `requireUser`, `oauth.ts`, `login/route.ts`, `tests/[id]/page.tsx`, `services/calendar.ts`, `auth.ts`, `api.ts`, `db.ts`, `services/quiz.ts`, `data.ts`, `zod`, `tests.ts`, `validation.ts`, `auth.ts`, `(app)/page.tsx`, `services/timer.ts`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `services/files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07539682539682539 - nodes in this community are weakly interconnected._