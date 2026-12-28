# Graph Report - study  (2026-12-28)

## Corpus Check
- 361 files · ~153,447 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .example 1, .toml 1)

## Summary
- 2261 nodes · 7653 edges · 117 communities (107 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b667d9b6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- topics/[id]/page.tsx
- question-dialog.tsx
- services/recall.ts
- question-dialog.tsx
- schemas/inbox.ts
- admin-users.ts
- users-table.tsx
- timer/page.tsx
- csv.ts
- schemas/calendar.ts
- dependencies
- oauth.ts
- api.ts
- ops/study.ts
- Button
- package.json
- topics-manager.tsx
- "User"
- lib/study.ts
- ApiError
- charts.tsx
- profile-menu.tsx
- api.ts
- files/page.tsx
- getBaseUrl
- services/files.ts
- app-frame.tsx
- helpers.ts
- tasks.ts
- db.ts
- services/quiz.ts
- docs.ts
- data.ts
- Routes
- services/calendar.ts
- offline-timer.ts
- cn
- components.json
- lib/bracket-topics.ts
- welcome/page.tsx
- validation.ts
- constants.ts
- Tools
- compilerOptions
- quiz-figures.ts
- Prompt: Pivot Study Tracker into a study companion
- services/bracket.ts
- calendar-dates.ts
- schemas/quiz.ts
- tests.ts
- services/bracket.ts
- Field
- scripts
- Study Tracker
- (app)/page.tsx
- auth.ts
- timer-provider.tsx
- event-sheet.tsx
- lib/timer.ts
- quiz-markdown.tsx
- AI assistants (MCP)
- topics/page.tsx
- Quiz
- upload-client.ts
- Section
- ConfirmDialog
- timezone.ts
- app
- Study timer
- pdf.ts
- db
- minio
- Claude inbox
- Deploying on Orchard
- dropdown-menu.tsx
- Your account
- Progress and insights
- Getting started
- Subjects, topics and papers
- Superadmin
- sw.js
- api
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
- vitest
- openapi.ts
- sessions.ts
- csv.test.ts
- toggle-group.tsx
- bank/page.tsx
- compileExpression
- Recall
- backup.ts
- PlanReview
- validation.test.ts

## God Nodes (most connected - your core abstractions)
1. `Button()` - 136 edges
2. `ApiError` - 130 edges
3. `api()` - 109 edges
4. `next` - 109 edges
5. `react` - 82 edges
6. `Input()` - 57 edges
7. `server-only` - 54 edges
8. `lucide-react` - 54 edges
9. `requireUser()` - 53 edges
10. `db` - 52 edges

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

## Communities (117 total, 10 thin omitted)

### Community 0 - "topics/[id]/page.tsx"
Cohesion: 0.19
Nodes (19): NotFound(), metadata, QuestionsPage(), metadata, TopicDetailPage(), AutoSync(), EmptyState(), Pager() (+11 more)

### Community 1 - "question-dialog.tsx"
Cohesion: 0.09
Nodes (49): metadata, SettingsPage(), AdminExtras(), Stat(), Draft, DraftReview(), FilePicker(), Kind (+41 more)

### Community 2 - "services/recall.ts"
Cohesion: 0.05
Nodes (49): lines, Topic, cell(), flags(), GROUPS, prompts, routes, tools (+41 more)

### Community 3 - "question-dialog.tsx"
Cohesion: 0.14
Nodes (37): @hookform/resolvers, react-hook-form, Defaults, emptyValues(), QuestionDialogContext, QuestionForm(), readLastUsed(), TextField() (+29 more)

### Community 4 - "schemas/inbox.ts"
Cohesion: 0.20
Nodes (14): refineFigures(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingItemSchema, markingSubmitSchema, TASK_KINDS (+6 more)

### Community 5 - "admin-users.ts"
Cohesion: 0.17
Nodes (21): db, main(), nameFromEmail(), POST, DUMMY_HASH, hashPassword(), scrypt, verifyPassword() (+13 more)

### Community 6 - "users-table.tsx"
Cohesion: 0.14
Nodes (50): AdminUserRow, CreateUserDialog(), Pending, SetPasswordDialog(), BlockDialog(), EventDialog(), CatalogContext, useCatalog() (+42 more)

### Community 7 - "timer/page.tsx"
Cohesion: 0.30
Nodes (9): metadata, TimerPage(), Amount(), GoalSummary(), TodayProgress, BlockOption, startOfDay(), listSessions() (+1 more)

### Community 8 - "csv.ts"
Cohesion: 0.16
Nodes (13): createdAtSchema, CsvColumn, CsvRow, describe(), ImportResult, ImportRowError, importRows(), ImportStore (+5 more)

### Community 9 - "schemas/calendar.ts"
Cohesion: 0.12
Nodes (27): availabilitySchema, BLOCK_STATUSES, blockCreateSchema, blockDeleteSchema, blockFields, blockUpdateSchema, boundary, planContextSchema (+19 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (36): dependencies, aws4fetch@^1.0.20, cmdk@^1.1.1, cn@^0.5.2, fflate@^0.8.3, heic2any@^0.0.4, @hookform/resolvers@^7.0.9, katex@^0.19.1 (+28 more)

### Community 11 - "oauth.ts"
Cohesion: 0.16
Nodes (19): RFC-7009, RFC-7591, GET, POST, POST(), POST(), POST(), POST() (+11 more)

### Community 12 - "api.ts"
Cohesion: 0.10
Nodes (34): @modelcontextprotocol/sdk@^1.32.2, @modelcontextprotocol/sdk, DELETE, dynamic, GET, handle(), POST, RFC-9728 (+26 more)

### Community 13 - "ops/study.ts"
Cohesion: 0.18
Nodes (15): eventAt, expectedVersion, sessionCreateSchema, sessionListSchema, sessionUpdateSchema, SettingsInput, settingsSchema, TIMER_MODES (+7 more)

### Community 14 - "Button"
Cohesion: 0.11
Nodes (24): nextConfig, lucide-react, next, react, sonner, LoginForm(), LoginPage(), metadata (+16 more)

### Community 15 - "package.json"
Cohesion: 0.08
Nodes (33): eslintConfig, devDependencies, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, @playwright/test@^1.65.1, prisma@^6.19.3, tailwindcss@4.3.3 (+25 more)

### Community 16 - "topics-manager.tsx"
Cohesion: 0.17
Nodes (28): ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, metadata, TestPage(), StorageAdmin() (+20 more)

### Community 17 - ""User""
Cohesion: 0.05
Nodes (71): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+63 more)

### Community 18 - "lib/study.ts"
Cohesion: 0.19
Nodes (19): Plan, BLOCK_STATUS_CLASSES, BlockItem, addDaysKey(), BLOCK_DONE_RATIO, BlockStatus, dailySeries(), goalProgress() (+11 more)

### Community 19 - "ApiError"
Cohesion: 0.18
Nodes (21): ApiError, createTopic(), Plain, resolvePaper(), resolveRefs(), resolveSubject(), resolveTask(), resolveTopic() (+13 more)

### Community 20 - "charts.tsx"
Cohesion: 0.12
Nodes (34): metadata, ProgressPage(), VIEWS, Axis(), BarPoint, Bars(), edge(), Grow() (+26 more)

### Community 21 - "profile-menu.tsx"
Cohesion: 0.24
Nodes (8): next-themes@^0.4.6, next-themes, metadata, RootLayout(), viewport, PwaRegister(), ThemeProvider(), Toaster()

### Community 22 - "api.ts"
Cohesion: 0.12
Nodes (26): POST, GET, PATCH, DELETE, dynamic, GET, PATCH, POST (+18 more)

### Community 23 - "files/page.tsx"
Cohesion: 0.22
Nodes (17): FilesPage(), metadata, metadata, NewTaskPage(), FileList(), FileRow, Meter(), FileOption (+9 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.11
Nodes (20): RFC-6749, RFC-8414, dynamic, GET(), GET(), AuthorizePage(), dynamic, metadata (+12 more)

### Community 25 - "services/files.ts"
Cohesion: 0.11
Nodes (40): zod, storageLimitsSchema, userQuotaSchema, ALLOWED_MIME_TYPES, fileListSchema, filePagesSchema, fileUpdateSchema, MAX_PAGES_PER_CALL (+32 more)

### Community 26 - "app-frame.tsx"
Cohesion: 0.12
Nodes (22): @las-vejas/field@^0.3.0, @las-vejas/field, AppLayout(), dynamic, DocsLayout(), dynamic, AppFrame(), AppShell() (+14 more)

### Community 27 - "helpers.ts"
Cohesion: 0.19
Nodes (8): port, @playwright/test, ADMIN_EMAIL, ADMIN_PASSWORD, createToken(), expectToday(), login(), mcpCall()

### Community 28 - "tasks.ts"
Cohesion: 0.14
Nodes (21): server-only, metadata, TaskPage(), TaskActions(), act(), shellFeatures(), cancelTask(), createTask() (+13 more)

### Community 29 - "db.ts"
Cohesion: 0.13
Nodes (10): dynamic, Ctx, DELETE, Ctx, DELETE, POST, Ctx, DELETE (+2 more)

### Community 30 - "services/quiz.ts"
Cohesion: 0.14
Nodes (24): AttemptPage(), metadata, assertQuestionRefs(), attemptInclude, attemptView(), createQuiz(), createQuizQuestion(), createRetryWrongQuiz() (+16 more)

### Community 31 - "docs.ts"
Cohesion: 0.14
Nodes (18): react-markdown@^10.1.0, remark-gfm@^4.0.1, react-markdown, remark-gfm, GET(), DocsHome(), metadata, DocPage() (+10 more)

### Community 32 - "data.ts"
Cohesion: 0.15
Nodes (22): assertQuestionRelations(), assertQuestionTest(), createPaper(), createQuestion(), deletePaper(), deleteQuestion(), deleteSubject(), deleteTopic() (+14 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "services/calendar.ts"
Cohesion: 0.11
Nodes (33): RFC-5545, blockStatus(), missingBlockTime(), doneClientId(), logDoneBlocks(), replaceDoneTime(), unlogDoneBlocks(), acceptPlan() (+25 more)

### Community 35 - "offline-timer.ts"
Cohesion: 0.06
Nodes (53): OfflineBanner(), subscribe(), useOnline(), QuestionDialogApi, TimeZonePicker(), send(), SyncManager(), ActionResult (+45 more)

### Community 36 - "cn"
Cohesion: 0.15
Nodes (4): cn, radix-ui, ScrollArea(), ScrollBar()

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "lib/bracket-topics.ts"
Cohesion: 0.21
Nodes (11): bracketTopics(), bracketTopicsSchema, BUNDLED, TopicLists, physicsTopics, SEED_SUBJECTS, SeedSubject, CUSTOM_SUBJECT_COLOURS (+3 more)

### Community 39 - "welcome/page.tsx"
Cohesion: 0.31
Nodes (7): metadata, SubjectsPage(), dynamic, metadata, WelcomePage(), listSubjects(), listSubjectPresets()

### Community 40 - "validation.ts"
Cohesion: 0.08
Nodes (27): QUESTION_SOURCES, SUBJECT_PRESETS, adminUserUpdateSchema, changePasswordSchema, colour, emailSchema, loginSchema, optionalPercent (+19 more)

### Community 41 - "constants.ts"
Cohesion: 0.07
Nodes (41): vitest, DraftItem, FormValues, Logged, COMMAND_WORDS, MistakeTypeValue, QUESTION_SOURCE_LABELS, QuestionSourceValue (+33 more)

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
Cohesion: 0.11
Nodes (17): 10. Data model (propose, then build), 11. Docs, superadmin, deployment, 12. Tests and quality checks, 1. Study timer, 2. Calendar and planning, 3. Tests and results, 4. Files (S3-compatible storage), 5. AI marking and extraction through MCP ("Claude inbox") (+9 more)

### Community 46 - "services/bracket.ts"
Cohesion: 0.19
Nodes (17): BRACKET_KEY, bracketConnectSchema, bracketPageSchema, changesTo(), clientIdOf(), entryFrom(), findTopic(), mistakeFrom() (+9 more)

### Community 47 - "calendar-dates.ts"
Cohesion: 0.26
Nodes (16): CalendarView(), navigate(), step(), EventChip(), rangeFor(), View, addMonthsKey(), formatKey() (+8 more)

### Community 48 - "schemas/quiz.ts"
Cohesion: 0.17
Nodes (17): BankQuestion, id(), answerSchema, attemptStartSchema, checkFiguresIn(), checkQuestion(), DIFFICULTIES, extractedSaveSchema (+9 more)

### Community 49 - "tests.ts"
Cohesion: 0.15
Nodes (20): @prisma/client, GradeBoundary, gradeFor(), parseBoundaries(), TEST_KINDS, TestKindValue, TestLike, testTotals() (+12 more)

### Community 50 - "services/bracket.ts"
Cohesion: 0.20
Nodes (17): BracketAnswer, bracketMeSchema, PREFIX, topicListsFrom(), keyFor(), seal(), unseal(), allAnswers() (+9 more)

### Community 52 - "Field"
Cohesion: 0.32
Nodes (3): clamp(), Field, Strips()

### Community 54 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, build:seed, db:deploy, db:migrate, db:seed, dev, docs:gen (+8 more)

### Community 55 - "Study Tracker"
Cohesion: 0.13
Nodes (14): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+6 more)

### Community 56 - "(app)/page.tsx"
Cohesion: 0.11
Nodes (35): CalendarPage(), metadata, InboxPage(), metadata, TaskList, TaskRows(), metadata, TodayPage() (+27 more)

### Community 57 - "auth.ts"
Cohesion: 0.15
Nodes (22): POST, POST(), SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, createSessionToken(), encoder, getSessionSecret(), hmacKey() (+14 more)

### Community 58 - "timer-provider.tsx"
Cohesion: 0.17
Nodes (19): Avatar(), initials(), ClockDigits(), MiniPlayer(), alertText(), TimerContext, useTimer(), MODES (+11 more)

### Community 59 - "event-sheet.tsx"
Cohesion: 0.40
Nodes (4): Bracket, Connecting, What is copied, When

### Community 60 - "lib/timer.ts"
Cohesion: 0.12
Nodes (32): TimerApi, allowedEvents(), computeTimerState(), advance(), ms(), Phase, phaseAt(), phaseDuration() (+24 more)

### Community 61 - "quiz-markdown.tsx"
Cohesion: 0.20
Nodes (14): COLOURS, FigureError(), fmt(), niceStep(), PAD, padRange(), QuizDrawing(), QuizGraph() (+6 more)

### Community 62 - "AI assistants (MCP)"
Cohesion: 0.18
Nodes (10): AI assistants (MCP), claude.ai and Claude Desktop, Claude Code and other CLI clients, How OAuth works (for client developers), Naming things, Permissions (scopes), Resources, Security (+2 more)

### Community 63 - "topics/page.tsx"
Cohesion: 0.32
Nodes (11): metadata, TopicsPage(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), missingTopics() (+3 more)

### Community 64 - "Quiz"
Cohesion: 0.18
Nodes (10): Drawings, Formatting, maths, graphs and drawings, Getting quizzes, Graphs, Maths, Quiz, Results and stats, Taking a quiz (+2 more)

### Community 65 - "upload-client.ts"
Cohesion: 0.20
Nodes (11): FilePage(), metadata, isHeic(), prepareFile(), put(), toJpeg(), UploadedFile, uploadFile() (+3 more)

### Community 66 - "Section"
Cohesion: 0.25
Nodes (10): AppearancePanel(), MODES, FilterLink, FilterLinks(), PlannedVsActual(), dayLabel(), StudyTimeSection(), Section() (+2 more)

### Community 67 - "ConfirmDialog"
Cohesion: 0.30
Nodes (11): ConfirmDialog(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader() (+3 more)

### Community 68 - "timezone.ts"
Cohesion: 0.23
Nodes (13): pad(), toDateInput(), toLocalInput(), formatter(), formatters, formatWith(), isValidTimeZone(), offsetMs() (+5 more)

### Community 69 - "app"
Cohesion: 0.29
Nodes (7): build, env_file, ports, restart, context, secrets, app

### Community 70 - "Study timer"
Cohesion: 0.20
Nodes (9): Alerts, Daily goal and streak, Modes, Offline, Sessions, Stats, Study timer, Tags (+1 more)

### Community 71 - "pdf.ts"
Cohesion: 0.26
Nodes (11): CACHE_DIR, cachedPdf(), exists(), forgetPdf(), pdfPageCount(), pdfText(), pruneCache(), renderPdfPage() (+3 more)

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

### Community 76 - "dropdown-menu.tsx"
Cohesion: 0.15
Nodes (8): SubjectsManager(), SessionRow, SessionsList(), DropdownMenu(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuSeparator(), DropdownMenuTrigger()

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

### Community 83 - "api"
Cohesion: 0.06
Nodes (39): onSubmit(), saveLimits(), saveUser(), submit(), submit(), confirmPending(), patch(), save() (+31 more)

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

### Community 105 - "vitest"
Cohesion: 0.40
Nodes (4): checkQuestionRelations(), csTopic, kinematics, physics

### Community 106 - "openapi.ts"
Cohesion: 0.29
Nodes (8): dynamic, GET(), ERROR, Json, jsonSchema(), MANUAL, openApiDocument(), operation()

### Community 107 - "sessions.ts"
Cohesion: 0.38
Nodes (10): assertStudyBlock(), assertSubjectTopic(), isUniqueViolation(), createSession(), deleteSession(), focusedSeconds(), getSession(), sessionInclude (+2 more)

### Community 108 - "csv.test.ts"
Cohesion: 0.22
Nodes (7): DataPage(), metadata, CSV_COLUMNS, parseCsv(), header, question(), row()

### Community 109 - "toggle-group.tsx"
Cohesion: 0.33
Nodes (6): class-variance-authority@^0.7.1, class-variance-authority, ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 110 - "bank/page.tsx"
Cohesion: 0.38
Nodes (6): BankPage(), metadata, stripQuizMarkdown(), DIFFICULTY_LABELS, ORIGIN_LABELS, listQuizQuestions()

### Community 111 - "compileExpression"
Cohesion: 0.46
Nodes (8): compileExpression(), expr(), power(), primary(), term(), unary(), expression, tokenize()

### Community 112 - "Recall"
Cohesion: 0.33
Nodes (5): Connecting, Recall, Subjects, What counts as a session, When

### Community 113 - "backup.ts"
Cohesion: 0.60
Nodes (5): toCsv(), buildBackup(), cell(), csv(), exportQuestionsCsv()

### Community 115 - "PlanReview"
Cohesion: 0.50
Nodes (4): metadata, PlanPage(), PlanReview(), decide()

## Knowledge Gaps
- **8 isolated node(s):** `RFC-6749`, `RFC-7009`, `RFC-7591`, `RFC-9728`, `RFC-8414` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 687 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Button` to `topics/[id]/page.tsx`, `question-dialog.tsx`, `question-dialog.tsx`, `admin-users.ts`, `users-table.tsx`, `timer/page.tsx`, `dependencies`, `oauth.ts`, `package.json`, `topics-manager.tsx`, `charts.tsx`, `profile-menu.tsx`, `api.ts`, `files/page.tsx`, `getBaseUrl`, `app-frame.tsx`, `tasks.ts`, `db.ts`, `services/quiz.ts`, `docs.ts`, `offline-timer.ts`, `welcome/page.tsx`, `calendar-dates.ts`, `(app)/page.tsx`, `auth.ts`, `timer-provider.tsx`, `topics/page.tsx`, `upload-client.ts`, `Section`, `dropdown-menu.tsx`, `csv.test.ts`, `bank/page.tsx`, `PlanReview`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **What connects `RFC-6749`, `RFC-7009`, `RFC-7591` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `question-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08893360160965795 - nodes in this community are weakly interconnected._
- **Why does `Button()` connect `Button` to `topics/[id]/page.tsx`, `question-dialog.tsx`, `question-dialog.tsx`, `users-table.tsx`, `topics-manager.tsx`, `charts.tsx`, `files/page.tsx`, `getBaseUrl`, `tasks.ts`, `docs.ts`, `offline-timer.ts`, `calendar-dates.ts`, `(app)/page.tsx`, `timer-provider.tsx`, `topics/page.tsx`, `ConfirmDialog`, `dropdown-menu.tsx`, `api`, `bank/page.tsx`, `PlanReview`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `services/recall.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.053410893707033315 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `question-dialog.tsx`, `question-dialog.tsx`, `users-table.tsx`, `dependencies`, `package.json`, `topics-manager.tsx`, `charts.tsx`, `profile-menu.tsx`, `app-frame.tsx`, `offline-timer.ts`, `cn`, `calendar-dates.ts`, `Field`, `(app)/page.tsx`, `auth.ts`, `timer-provider.tsx`, `quiz-markdown.tsx`, `topics/page.tsx`, `Section`, `ConfirmDialog`, `dropdown-menu.tsx`, `toggle-group.tsx`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `question-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13876040703052728 - nodes in this community are weakly interconnected._