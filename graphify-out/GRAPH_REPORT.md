# Graph Report - study  (2026-12-28)

## Corpus Check
- 351 files · ~148,334 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .example 1, .toml 1)

## Summary
- 2203 nodes · 7431 edges · 109 communities (99 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7cdd77a9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- progress/page.tsx
- question-dialog.tsx
- ApiError
- api
- schemas/inbox.ts
- db.ts
- question-editor.tsx
- calendar-view.tsx
- csv.ts
- (app)/page.tsx
- dependencies
- oauth.ts
- api.ts
- ops/study.ts
- Input
- package.json
- tests/[id]/page.tsx
- "User"
- lib/study.ts
- insights.ts
- charts.tsx
- profile-menu.tsx
- [...path]/route.ts
- next
- getBaseUrl
- services/files.ts
- (app)/layout.tsx
- next
- tasks.ts
- db.ts
- services/quiz.ts
- docs.ts
- data.ts
- Routes
- services/calendar.ts
- topic-combobox.tsx
- react
- components.json
- grades.ts
- next
- validation.ts
- stats.ts
- Tools
- compilerOptions
- quiz-figures.ts
- Prompt: Pivot Study Tracker into a study companion
- auth.ts
- calendar-dates.ts
- idb-queue.ts
- tests.ts
- app-shell.tsx
- Field
- scripts
- Study Tracker
- auth.ts
- toggle-group.tsx
- timer-screen.tsx
- event-sheet.tsx
- lib/timer.ts
- quiz-markdown.tsx
- AI assistants (MCP)
- topics/page.tsx
- Quiz
- new-task-form.tsx
- timer/page.tsx
- ConfirmDialog
- vitest
- app
- Study timer
- compileExpression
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
- question-dialog.tsx
- lib/quiz.ts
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
- index.ts
- services/timer.ts
- block-time.ts
- attempt/[id]/page.tsx

## God Nodes (most connected - your core abstractions)
1. `Button()` - 134 edges
2. `ApiError` - 125 edges
3. `api()` - 107 edges
4. `next` - 106 edges
5. `react` - 81 edges
6. `Input()` - 55 edges
7. `lucide-react` - 54 edges
8. `requireUser()` - 53 edges
9. `server-only` - 52 edges
10. `db` - 51 edges

## Surprising Connections (you probably didn't know these)
- `10. Data model (propose, then build)` --references--> `CalendarEvent`  [INFERRED]
  prompts/pivot-study-companion.md → src/lib/calendar-ui.ts
- `op()` --calls--> `defineOp()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/server/ops/types.ts
- `AuthorizeRequest` --references--> `Scope`  [EXTRACTED]
  src/server/oauth.ts → src/lib/scopes.ts
- `createPaper()` --calls--> `ApiError`  [EXTRACTED]
  src/server/data.ts → src/server/api.ts
- `adminSetUserQuota()` --calls--> `ApiError`  [EXTRACTED]
  src/server/services/admin-storage.ts → src/server/api.ts

## Import Cycles
- None detected.

## Communities (109 total, 10 thin omitted)

### Community 0 - "progress/page.tsx"
Cohesion: 0.14
Nodes (29): NotFound(), metadata, ProgressPage(), VIEWS, metadata, QuestionsPage(), metadata, TopicDetailPage() (+21 more)

### Community 1 - "question-dialog.tsx"
Cohesion: 0.12
Nodes (38): sonner, AdminExtras(), Stat(), QuizMarkdown(), Attempt, AttemptQuestion, OptionList(), QuizTaker() (+30 more)

### Community 2 - "ApiError"
Cohesion: 0.17
Nodes (21): ApiError, createTopic(), Plain, resolvePaper(), resolveRefs(), resolveSubject(), resolveTask(), resolveTopic() (+13 more)

### Community 3 - "api"
Cohesion: 0.07
Nodes (45): react-hook-form, saveLimits(), saveUser(), submit(), submit(), confirmPending(), patch(), changeRole() (+37 more)

### Community 4 - "schemas/inbox.ts"
Cohesion: 0.20
Nodes (14): refineFigures(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingItemSchema, markingSubmitSchema, TASK_KINDS (+6 more)

### Community 5 - "db.ts"
Cohesion: 0.11
Nodes (18): server-only, dynamic, Ctx, Ctx, DELETE, POST, Ctx, assertNotLastSuperadmin() (+10 more)

### Community 6 - "question-editor.tsx"
Cohesion: 0.18
Nodes (21): DocsLayout(), DocsNav(), hrefFor(), FileViewer(), ViewerFile, Draft, DraftReview(), Field() (+13 more)

### Community 7 - "calendar-view.tsx"
Cohesion: 0.09
Nodes (26): CalendarView(), EventChip(), View, EventDialog(), Plan, PlanReview(), decide(), FormValues (+18 more)

### Community 8 - "csv.ts"
Cohesion: 0.10
Nodes (25): POST, createdAtSchema, CSV_COLUMNS, CsvColumn, CsvRow, describe(), ImportResult, ImportRowError (+17 more)

### Community 9 - "(app)/page.tsx"
Cohesion: 0.22
Nodes (14): metadata, TodayPage(), metadata, Row(), TestsPage(), day(), GRID, SubjectSeries (+6 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (34): dependencies, aws4fetch@^1.0.20, cmdk@^1.1.1, cn@^0.5.2, fflate@^0.8.3, heic2any@^0.0.4, @hookform/resolvers@^7.0.9, @las-vejas/field@^0.3.0 (+26 more)

### Community 11 - "oauth.ts"
Cohesion: 0.13
Nodes (22): RFC-6749, RFC-7009, RFC-7591, GET, POST, POST(), POST(), POST() (+14 more)

### Community 12 - "api.ts"
Cohesion: 0.08
Nodes (50): @modelcontextprotocol/sdk, DELETE, dynamic, GET, handle(), POST, RFC-9728, DEFAULT_SCOPES (+42 more)

### Community 13 - "ops/study.ts"
Cohesion: 0.16
Nodes (22): zod, clientId, dateTime(), id(), optionalDateTime(), optionalText(), qInt(), subjectRef (+14 more)

### Community 14 - "Input"
Cohesion: 0.14
Nodes (42): CreateUserDialog(), SetPasswordDialog(), BlockDialog(), save(), CatalogContext, useCatalog(), AskClaudeButton(), PROMPTS (+34 more)

### Community 15 - "package.json"
Cohesion: 0.08
Nodes (33): eslintConfig, devDependencies, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, @playwright/test@^1.65.1, prisma@^6.19.3, tailwindcss@4.3.3 (+25 more)

### Community 16 - "tests/[id]/page.tsx"
Cohesion: 0.13
Nodes (35): @hookform/resolvers, ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, metadata, TestPage() (+27 more)

### Community 17 - ""User""
Cohesion: 0.05
Nodes (70): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+62 more)

### Community 18 - "lib/study.ts"
Cohesion: 0.22
Nodes (16): BLOCK_DONE_RATIO, BlockStatus, blockStatus(), dailySeries(), goalProgress(), plannedVsActual(), SessionLike, studyStreak() (+8 more)

### Community 19 - "insights.ts"
Cohesion: 0.20
Nodes (15): addDays(), computeInsights(), computeStreak(), daysBetween(), InsightQuestion, TopicChange, aggregate(), percent() (+7 more)

### Community 20 - "charts.tsx"
Cohesion: 0.20
Nodes (19): Amount(), GoalSummary(), TodayProgress, Axis(), BarPoint, Bars(), edge(), Grow() (+11 more)

### Community 21 - "profile-menu.tsx"
Cohesion: 0.31
Nodes (6): metadata, RootLayout(), viewport, PwaRegister(), ThemeProvider(), Toaster()

### Community 22 - "[...path]/route.ts"
Cohesion: 0.29
Nodes (6): DELETE, dynamic, GET, PATCH, POST, PUT

### Community 23 - "next"
Cohesion: 0.11
Nodes (18): nextConfig, next, DataPage(), metadata, metadata, SettingsPage(), AppearancePanel(), MODES (+10 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.10
Nodes (20): RFC-8414, POST(), dynamic, GET(), POST(), GET(), AuthorizePage(), dynamic (+12 more)

### Community 25 - "services/files.ts"
Cohesion: 0.08
Nodes (52): storageLimitsSchema, userQuotaSchema, ALLOWED_MIME_TYPES, fileListSchema, filePagesSchema, fileUpdateSchema, MAX_PAGES_PER_CALL, uploadCreateSchema (+44 more)

### Community 26 - "(app)/layout.tsx"
Cohesion: 0.21
Nodes (13): AppLayout(), dynamic, CatalogProvider(), ClaudeStatusProvider(), UserProvider(), SettingsInput, loadCatalog(), DEFAULT_SETTINGS (+5 more)

### Community 27 - "next"
Cohesion: 0.34
Nodes (10): FilesPage(), metadata, metadata, NewTaskPage(), FileList(), TestFiles(), formatBytes(), listFiles() (+2 more)

### Community 28 - "tasks.ts"
Cohesion: 0.26
Nodes (15): cancelTask(), createTask(), failTask(), getTask(), getTaskRow(), HOW_TO, ownedReadyFiles(), quizAnswersForTask() (+7 more)

### Community 29 - "db.ts"
Cohesion: 0.12
Nodes (27): @prisma/client@^6.19.3, db, main(), nameFromEmail(), @prisma/client, POST, DELETE, POST (+19 more)

### Community 30 - "services/quiz.ts"
Cohesion: 0.09
Nodes (38): BankQuestion, answerSchema, attemptStartSchema, checkFiguresIn(), checkQuestion(), DIFFICULTIES, DIFFICULTY_LABELS, extractedSaveSchema (+30 more)

### Community 31 - "docs.ts"
Cohesion: 0.06
Nodes (35): port, @playwright/test, lines, Topic, cell(), flags(), GROUPS, prompts (+27 more)

### Community 32 - "data.ts"
Cohesion: 0.10
Nodes (33): checkQuestionRelations(), assertQuestionRelations(), assertQuestionTest(), createPaper(), createQuestion(), deletePaper(), deleteQuestion(), deleteSubject() (+25 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "services/calendar.ts"
Cohesion: 0.13
Nodes (26): RFC-5545, acceptPlan(), assertTest(), blockInclude, BlockRow, blockView(), BlockView, calendarFeed() (+18 more)

### Community 35 - "topic-combobox.tsx"
Cohesion: 0.29
Nodes (12): TimeZonePicker(), TopicCombobox(), Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList() (+4 more)

### Community 36 - "react"
Cohesion: 0.08
Nodes (27): cn, lucide-react, radix-ui, react, LoginForm(), onSubmit(), LoginPage(), metadata (+19 more)

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "grades.ts"
Cohesion: 0.31
Nodes (8): GradeBoundary, gradeFor(), parseBoundaries(), TEST_KINDS, TestKindValue, TestLike, testTotals(), boundaries

### Community 39 - "next"
Cohesion: 0.31
Nodes (7): metadata, SubjectsPage(), dynamic, metadata, WelcomePage(), listSubjects(), listSubjectPresets()

### Community 40 - "validation.ts"
Cohesion: 0.08
Nodes (24): qBool, adminUserCreateSchema, adminUserUpdateSchema, colour, emailSchema, loginSchema, optionalPercent, paperUpdateSchema (+16 more)

### Community 41 - "stats.ts"
Cohesion: 0.08
Nodes (30): DraftItem, FormValues, Logged, COMMAND_WORDS, MistakeTypeValue, QUESTION_SOURCE_LABELS, QUESTION_SOURCES, QuestionSourceValue (+22 more)

### Community 42 - "Tools"
Cohesion: 0.11
Nodes (19): Calendar, Claude inbox, Data, Docs, Files, Marking, Papers, Question log (+11 more)

### Community 43 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 44 - "quiz-figures.ts"
Cohesion: 0.15
Nodes (15): axis, checkFigures(), CompiledExpression, CONSTANTS, FIGURES_GUIDE, finite, FUNCTIONS, GraphSpec (+7 more)

### Community 45 - "Prompt: Pivot Study Tracker into a study companion"
Cohesion: 0.12
Nodes (16): 10. Data model (propose, then build), 11. Docs, superadmin, deployment, 12. Tests and quality checks, 1. Study timer, 2. Calendar and planning, 3. Tests and results, 4. Files (S3-compatible storage), 5. AI marking and extraction through MCP ("Claude inbox") (+8 more)

### Community 46 - "auth.ts"
Cohesion: 0.06
Nodes (54): BRACKET_KEY, BracketAnswer, bracketConnectSchema, bracketMeSchema, bracketPageSchema, changesTo(), clientIdOf(), entryFrom() (+46 more)

### Community 47 - "calendar-dates.ts"
Cohesion: 0.30
Nodes (13): navigate(), step(), rangeFor(), addMonthsKey(), keyToUtc(), monthGridKeys(), monthStartKey(), parts() (+5 more)

### Community 48 - "idb-queue.ts"
Cohesion: 0.16
Nodes (13): send(), SyncManager(), notifyQueueChanged(), QUEUE_EVENT, run(), SYNC_EVENT, memoryStore(), QueuedWrite (+5 more)

### Community 49 - "tests.ts"
Cohesion: 0.12
Nodes (28): availabilitySchema, BLOCK_STATUSES, blockCreateSchema, blockDeleteSchema, blockFields, blockUpdateSchema, boundary, planContextSchema (+20 more)

### Community 50 - "app-shell.tsx"
Cohesion: 0.19
Nodes (11): AppShell(), find(), HIT_ICONS, MORE, PAGES, SETTINGS, ShellFeatures, WITH_TIMER_BUTTON (+3 more)

### Community 52 - "Field"
Cohesion: 0.32
Nodes (3): clamp(), Field, Strips()

### Community 54 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, build:seed, db:deploy, db:migrate, db:seed, dev, docs:gen (+8 more)

### Community 55 - "Study Tracker"
Cohesion: 0.13
Nodes (14): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+6 more)

### Community 56 - "auth.ts"
Cohesion: 0.10
Nodes (39): CalendarPage(), metadata, metadata, PlanPage(), FilePage(), metadata, metadata, TaskPage() (+31 more)

### Community 57 - "toggle-group.tsx"
Cohesion: 0.33
Nodes (6): class-variance-authority@^0.7.1, class-variance-authority, ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 58 - "timer-screen.tsx"
Cohesion: 0.16
Nodes (17): Avatar(), initials(), SubjectTopicPicker(), ClockDigits(), MODES, readLast(), Settings, TimerScreen() (+9 more)

### Community 59 - "event-sheet.tsx"
Cohesion: 0.40
Nodes (4): Bracket, Connecting, What is copied, When

### Community 60 - "lib/timer.ts"
Cohesion: 0.17
Nodes (18): TimerApi, computeTimerState(), advance(), ms(), Phase, phaseAt(), phaseDuration(), TimerConfig (+10 more)

### Community 61 - "quiz-markdown.tsx"
Cohesion: 0.10
Nodes (24): katex@^0.19.1, react-markdown@^10.1.0, remark-breaks@^4.0.0, remark-gfm@^4.0.1, remark-math@^6.0.0, katex, react-markdown, remark-breaks (+16 more)

### Community 62 - "AI assistants (MCP)"
Cohesion: 0.18
Nodes (10): AI assistants (MCP), claude.ai and Claude Desktop, Claude Code and other CLI clients, How OAuth works (for client developers), Naming things, Permissions (scopes), Resources, Security (+2 more)

### Community 63 - "topics/page.tsx"
Cohesion: 0.42
Nodes (8): metadata, TopicsPage(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), listPapers()

### Community 64 - "Quiz"
Cohesion: 0.18
Nodes (10): Drawings, Formatting, maths, graphs and drawings, Getting quizzes, Graphs, Maths, Quiz, Results and stats, Taking a quiz (+2 more)

### Community 65 - "new-task-form.tsx"
Cohesion: 0.15
Nodes (19): FileRow, UploadButton(), FileOption, FilePicker(), Kind, KINDS, NewTaskForm(), OfflineBanner() (+11 more)

### Community 66 - "timer/page.tsx"
Cohesion: 0.46
Nodes (6): metadata, TimerPage(), BlockOption, startOfDay(), listSessions(), todayBlockOptions()

### Community 67 - "ConfirmDialog"
Cohesion: 0.19
Nodes (18): ConfirmDialog(), BoundariesEditor(), NewTestButton(), TestHeaderActions(), TestResultForm(), save(), AlertDialog(), AlertDialogAction() (+10 more)

### Community 69 - "app"
Cohesion: 0.29
Nodes (7): build, env_file, ports, restart, context, secrets, app

### Community 70 - "Study timer"
Cohesion: 0.20
Nodes (9): Alerts, Daily goal and streak, Modes, Offline, Sessions, Stats, Study timer, Tags (+1 more)

### Community 71 - "compileExpression"
Cohesion: 0.46
Nodes (8): compileExpression(), expr(), power(), primary(), term(), unary(), expression, tokenize()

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

### Community 83 - "question-dialog.tsx"
Cohesion: 0.12
Nodes (31): BracketAutoSync(), Defaults, emptyValues(), QuestionDialogApi, QuestionDialogContext, QuestionForm(), onSubmit(), readLastUsed() (+23 more)

### Community 84 - "lib/quiz.ts"
Cohesion: 0.40
Nodes (8): attemptTotals(), buildAttemptOrder(), displayedToOriginal(), markMcq(), OrderEntry, seededRandom(), shuffle(), answerQuestion()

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

### Community 106 - "index.ts"
Cohesion: 0.14
Nodes (15): dynamic, GET(), bracketOps, calendarOps, catalogOps, fileOps, inboxOps, ERROR (+7 more)

### Community 107 - "services/timer.ts"
Cohesion: 0.24
Nodes (20): allowedEvents(), assertStudyBlock(), assertSubjectTopic(), isUniqueViolation(), createSession(), deleteSession(), focusedSeconds(), getSession() (+12 more)

### Community 110 - "block-time.ts"
Cohesion: 0.60
Nodes (5): missingBlockTime(), doneClientId(), logDoneBlocks(), replaceDoneTime(), unlogDoneBlocks()

### Community 111 - "attempt/[id]/page.tsx"
Cohesion: 0.40
Nodes (5): AttemptPage(), metadata, attemptView(), getAttempt(), submitAttempt()

## Knowledge Gaps
- **8 isolated node(s):** `RFC-6749`, `RFC-7009`, `RFC-7591`, `RFC-9728`, `RFC-8414` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 669 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `progress/page.tsx`, `question-dialog.tsx`, `db.ts`, `question-editor.tsx`, `calendar-view.tsx`, `csv.ts`, `(app)/page.tsx`, `dependencies`, `oauth.ts`, `api.ts`, `Input`, `package.json`, `tests/[id]/page.tsx`, `profile-menu.tsx`, `getBaseUrl`, `(app)/layout.tsx`, `next`, `db.ts`, `docs.ts`, `react`, `next`, `auth.ts`, `idb-queue.ts`, `app-shell.tsx`, `auth.ts`, `timer-screen.tsx`, `topics/page.tsx`, `new-task-form.tsx`, `timer/page.tsx`, `ConfirmDialog`, `question-dialog.tsx`, `attempt/[id]/page.tsx`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **What connects `RFC-6749`, `RFC-7009`, `RFC-7591` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `progress/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13732004429678848 - nodes in this community are weakly interconnected._
- **Why does `ApiError` connect `ApiError` to `db.ts`, `csv.ts`, `(app)/page.tsx`, `oauth.ts`, `api.ts`, `tests/[id]/page.tsx`, `services/files.ts`, `tasks.ts`, `db.ts`, `services/quiz.ts`, `data.ts`, `services/calendar.ts`, `validation.ts`, `auth.ts`, `tests.ts`, `auth.ts`, `lib/quiz.ts`, `services/timer.ts`, `attempt/[id]/page.tsx`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `question-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11986531986531987 - nodes in this community are weakly interconnected._
- **Why does `Button()` connect `ConfirmDialog` to `progress/page.tsx`, `new-task-form.tsx`, `question-dialog.tsx`, `api`, `react`, `topic-combobox.tsx`, `question-editor.tsx`, `calendar-view.tsx`, `(app)/page.tsx`, `Input`, `tests/[id]/page.tsx`, `app-shell.tsx`, `question-dialog.tsx`, `auth.ts`, `getBaseUrl`, `timer-screen.tsx`, `next`, `topics/page.tsx`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `api` be split into smaller, more focused modules?**
  _Cohesion score 0.07215541165587419 - nodes in this community are weakly interconnected._