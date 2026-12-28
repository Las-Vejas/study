# Graph Report - study  (2026-12-28)

## Corpus Check
- 341 files · ~143,945 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .example 1, .toml 1)

## Summary
- 2176 nodes · 7336 edges · 105 communities (97 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e9eccaeb`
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
- api.ts
- timer-provider.tsx
- users-table.tsx
- package.json
- tests/[id]/page.tsx
- "User"
- timezone.ts
- server-only
- charts.tsx
- profile-menu.tsx
- calendar-dates.ts
- api
- getBaseUrl
- lib/study.ts
- calendar-view.tsx
- next
- schemas/quiz.ts
- db.ts
- services/quiz.ts
- gen-docs.ts
- data.ts
- Routes
- services/calendar.ts
- ConfirmDialog
- timer-panel.tsx
- components.json
- grades.ts
- next
- validation.ts
- insights.ts
- Tools
- compilerOptions
- docs.ts
- Prompt: Pivot Study Tracker into a study companion
- auth.ts
- stats.ts
- offline-timer.ts
- settings/page.tsx
- quiz-figures.ts
- quiz-markdown.tsx
- scripts
- Study Tracker
- (app)/page.tsx
- helpers.ts
- app-shell.tsx
- event-sheet.tsx
- ApiError
- (app)/layout.tsx
- AI assistants (MCP)
- topics/page.tsx
- Quiz
- upload-client.ts
- [...path]/route.ts
- lib/quiz.ts
- vitest
- app
- Study timer
- question-dialog.tsx
- db
- minio
- Claude inbox
- Deploying on Orchard
- compileExpression
- Your account
- Progress and insights
- Getting started
- Subjects, topics and papers
- Superadmin
- sw.js
- MistakeTypeValue
- attempt/[id]/page.tsx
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
- `op()` --calls--> `defineOp()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/server/ops/types.ts
- `describeQuestion()` --calls--> `formatDate()`  [EXTRACTED]
  src/server/ops/catalog.ts → src/lib/timezone.ts
- `createPaper()` --calls--> `ApiError`  [EXTRACTED]
  src/server/data.ts → src/server/api.ts
- `adminSetUserQuota()` --calls--> `ApiError`  [EXTRACTED]
  src/server/services/admin-storage.ts → src/server/api.ts

## Import Cycles
- None detected.

## Communities (105 total, 8 thin omitted)

### Community 0 - "progress/page.tsx"
Cohesion: 0.12
Nodes (35): NotFound(), metadata, ProgressPage(), VIEWS, metadata, QuestionsPage(), metadata, TopicDetailPage() (+27 more)

### Community 1 - "question-dialog.tsx"
Cohesion: 0.12
Nodes (38): AdminExtras(), Stat(), Draft, DraftReview(), QuizMarkdown(), Attempt, AttemptQuestion, OptionList() (+30 more)

### Community 2 - "services/files.ts"
Cohesion: 0.09
Nodes (44): ALLOWED_MIME_TYPES, fileListSchema, filePagesSchema, fileUpdateSchema, MAX_PAGES_PER_CALL, uploadCreateSchema, CACHE_DIR, cachedPdf() (+36 more)

### Community 3 - "Button"
Cohesion: 0.14
Nodes (19): lucide-react, react, sonner, DocsLayout(), AdminUserRow, Pending, CatalogContext, ClaudeContext (+11 more)

### Community 4 - "marking.ts"
Cohesion: 0.08
Nodes (41): refineFigures(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingItemSchema, markingSubmitSchema, TASK_KINDS (+33 more)

### Community 5 - "offline-timer.ts"
Cohesion: 0.19
Nodes (18): onSubmit(), PracticeButtons(), make(), saveAnswer(), ActionResult, labels(), offline(), offlineAware() (+10 more)

### Community 6 - "connections-panel.tsx"
Cohesion: 0.18
Nodes (27): CreateUserDialog(), DocsNav(), hrefFor(), FileViewer(), ViewerFile, UploadButton(), FilePicker(), Kind (+19 more)

### Community 7 - "vitest"
Cohesion: 0.14
Nodes (13): CalendarView(), EventChip(), SubjectsManager(), SessionRow, SessionsList(), DropdownMenu(), DropdownMenuContent(), DropdownMenuItem() (+5 more)

### Community 8 - "csv.ts"
Cohesion: 0.10
Nodes (22): DataPage(), metadata, createdAtSchema, CSV_COLUMNS, CsvColumn, CsvRow, describe(), ImportResult (+14 more)

### Community 9 - "requireUser"
Cohesion: 0.11
Nodes (34): metadata, PlanPage(), FilePage(), metadata, metadata, TaskPage(), InboxPage(), metadata (+26 more)

### Community 10 - "dependencies"
Cohesion: 0.05
Nodes (38): dependencies, aws4fetch@^1.0.20, class-variance-authority@^0.7.1, cmdk@^1.1.1, cn@^0.5.2, fflate@^0.8.3, @hookform/resolvers@^7.0.9, katex@^0.19.1 (+30 more)

### Community 11 - "oauth.ts"
Cohesion: 0.10
Nodes (31): RFC-6749, RFC-7009, RFC-7591, POST(), dynamic, Ctx, DELETE, GET (+23 more)

### Community 12 - "api.ts"
Cohesion: 0.08
Nodes (51): @modelcontextprotocol/sdk, DELETE, dynamic, GET, handle(), POST, RFC-9728, POST (+43 more)

### Community 13 - "timer-provider.tsx"
Cohesion: 0.22
Nodes (16): useCatalog(), OfflineContext, alertText(), TimerContext, TimerProvider(), MODES, readLast(), Settings (+8 more)

### Community 14 - "users-table.tsx"
Cohesion: 0.18
Nodes (27): SetPasswordDialog(), BlockDialog(), save(), AskClaudeButton(), PROMPTS, useClaudeConnected(), CopyPrompt(), start() (+19 more)

### Community 15 - "package.json"
Cohesion: 0.08
Nodes (33): eslintConfig, devDependencies, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, @playwright/test@^1.65.1, prisma@^6.19.3, tailwindcss@4.3.3 (+25 more)

### Community 16 - "tests/[id]/page.tsx"
Cohesion: 0.16
Nodes (30): ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, metadata, TestPage(), StorageAdmin() (+22 more)

### Community 17 - ""User""
Cohesion: 0.05
Nodes (70): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+62 more)

### Community 18 - "timezone.ts"
Cohesion: 0.21
Nodes (16): pad(), toDateInput(), formatDate(), formatter(), formatters, formatWith(), isValidTimeZone(), offsetMs() (+8 more)

### Community 19 - "server-only"
Cohesion: 0.12
Nodes (19): server-only, POST, storageLimitsSchema, userQuotaSchema, bracketOps, empty, calendarOps, catalogOps (+11 more)

### Community 20 - "charts.tsx"
Cohesion: 0.16
Nodes (22): Amount(), TodayProgress, Axis(), BarPoint, Bars(), edge(), Grow(), Line() (+14 more)

### Community 21 - "profile-menu.tsx"
Cohesion: 0.24
Nodes (8): next-themes@^0.4.6, next-themes, metadata, RootLayout(), viewport, PwaRegister(), ThemeProvider(), Toaster()

### Community 22 - "calendar-dates.ts"
Cohesion: 0.32
Nodes (12): navigate(), step(), rangeFor(), addMonthsKey(), formatKey(), keyToUtc(), monthGridKeys(), monthStartKey() (+4 more)

### Community 23 - "api"
Cohesion: 0.07
Nodes (32): saveLimits(), saveUser(), submit(), submit(), confirmPending(), patch(), decide(), changeRole() (+24 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.11
Nodes (18): RFC-8414, dynamic, GET(), dynamic, GET(), GET(), GET(), GET() (+10 more)

### Community 25 - "lib/study.ts"
Cohesion: 0.21
Nodes (15): BLOCK_DONE_RATIO, BlockStatus, blockStatus(), dailySeries(), goalProgress(), missingBlockTime(), plannedVsActual(), SessionLike (+7 more)

### Community 26 - "calendar-view.tsx"
Cohesion: 0.22
Nodes (13): View, EventDialog(), Plan, PlanReview(), ClientUser, UserContext, useUser(), BLOCK_STATUS_CLASSES (+5 more)

### Community 27 - "next"
Cohesion: 0.23
Nodes (15): FilesPage(), metadata, metadata, NewTaskPage(), FileList(), FileRow, FileOption, TestFiles() (+7 more)

### Community 28 - "schemas/quiz.ts"
Cohesion: 0.16
Nodes (17): BankQuestion, answerSchema, attemptStartSchema, checkFiguresIn(), checkQuestion(), DIFFICULTIES, DIFFICULTY_LABELS, extractedSaveSchema (+9 more)

### Community 29 - "db.ts"
Cohesion: 0.10
Nodes (35): db, main(), nameFromEmail(), @prisma/client, POST, Ctx, DELETE, POST (+27 more)

### Community 30 - "services/quiz.ts"
Cohesion: 0.16
Nodes (21): assertQuestionRefs(), attemptInclude, attemptView(), createQuiz(), createQuizQuestion(), createRetryWrongQuiz(), createWeakestQuiz(), deleteQuiz() (+13 more)

### Community 31 - "gen-docs.ts"
Cohesion: 0.15
Nodes (12): cell(), flags(), GROUPS, prompts, routes, tools, PROMPTS, ALL_OPS (+4 more)

### Community 32 - "data.ts"
Cohesion: 0.14
Nodes (24): assertQuestionRelations(), assertQuestionTest(), createPaper(), createQuestion(), deletePaper(), deleteQuestion(), deleteSubject(), deleteTopic() (+16 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "services/calendar.ts"
Cohesion: 0.07
Nodes (56): RFC-5545, zod, availabilitySchema, BLOCK_STATUSES, blockCreateSchema, blockDeleteSchema, blockFields, blockUpdateSchema (+48 more)

### Community 35 - "ConfirmDialog"
Cohesion: 0.06
Nodes (39): class-variance-authority, cn, radix-ui, ConfirmDialog(), TimeZonePicker(), TopicCombobox(), AlertDialog(), AlertDialogAction() (+31 more)

### Community 36 - "timer-panel.tsx"
Cohesion: 0.17
Nodes (17): TimerApi, computeTimerState(), advance(), ms(), Phase, phaseAt(), phaseDuration(), TimerEvent (+9 more)

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "grades.ts"
Cohesion: 0.27
Nodes (9): GradeBoundary, gradeFor(), parseBoundaries(), TEST_KIND_LABELS, TEST_KINDS, TestKindValue, TestLike, testTotals() (+1 more)

### Community 39 - "next"
Cohesion: 0.16
Nodes (9): nextConfig, next, metadata, SubjectsPage(), dynamic, metadata, WelcomePage(), listSubjects() (+1 more)

### Community 40 - "validation.ts"
Cohesion: 0.07
Nodes (33): adminUserCreateSchema, adminUserUpdateSchema, changePasswordSchema, colour, emailSchema, loginSchema, optionalPercent, paperUpdateSchema (+25 more)

### Community 41 - "insights.ts"
Cohesion: 0.25
Nodes (11): addDays(), computeInsights(), computeStreak(), daysBetween(), InsightQuestion, TopicChange, aggregate(), percent() (+3 more)

### Community 42 - "Tools"
Cohesion: 0.11
Nodes (19): Calendar, Claude inbox, Data, Docs, Files, Marking, Papers, Question log (+11 more)

### Community 43 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 44 - "docs.ts"
Cohesion: 0.17
Nodes (15): react-markdown@^10.1.0, react-markdown, GET(), DocsHome(), metadata, DocPage(), generateMetadata(), GET() (+7 more)

### Community 45 - "Prompt: Pivot Study Tracker into a study companion"
Cohesion: 0.12
Nodes (16): 10. Data model (propose, then build), 11. Docs, superadmin, deployment, 12. Tests and quality checks, 1. Study timer, 2. Calendar and planning, 3. Tests and results, 4. Files (S3-compatible storage), 5. AI marking and extraction through MCP ("Claude inbox") (+8 more)

### Community 46 - "auth.ts"
Cohesion: 0.07
Nodes (47): BRACKET_KEY, BracketAnswer, bracketConnectSchema, bracketMeSchema, bracketPageSchema, changesTo(), clientIdOf(), entryFrom() (+39 more)

### Community 47 - "stats.ts"
Cohesion: 0.12
Nodes (18): WEAK_TOPIC_COUNT, WEAK_TOPIC_MIN_QUESTIONS, Aggregate, computeStats(), groupBy(), Stats, StatSubject, StatTopic (+10 more)

### Community 48 - "offline-timer.ts"
Cohesion: 0.17
Nodes (13): send(), SyncManager(), notifyQueueChanged(), queueStore(), run(), SYNC_EVENT, memoryStore(), QueuedWrite (+5 more)

### Community 49 - "settings/page.tsx"
Cohesion: 0.07
Nodes (29): metadata, SettingsPage(), LoginForm(), onSubmit(), LoginPage(), metadata, AuthorizePage(), dynamic (+21 more)

### Community 50 - "quiz-figures.ts"
Cohesion: 0.15
Nodes (15): axis, checkFigures(), CompiledExpression, CONSTANTS, FIGURES_GUIDE, finite, FUNCTIONS, GraphSpec (+7 more)

### Community 52 - "quiz-markdown.tsx"
Cohesion: 0.20
Nodes (14): COLOURS, FigureError(), fmt(), niceStep(), PAD, padRange(), QuizDrawing(), QuizGraph() (+6 more)

### Community 54 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:seed, db:deploy, db:migrate, db:seed, dev, docs:gen (+7 more)

### Community 55 - "Study Tracker"
Cohesion: 0.13
Nodes (14): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+6 more)

### Community 56 - "(app)/page.tsx"
Cohesion: 0.21
Nodes (16): CalendarPage(), metadata, metadata, TodayPage(), metadata, TimerPage(), GoalSummary(), BlockOption (+8 more)

### Community 57 - "helpers.ts"
Cohesion: 0.19
Nodes (8): port, @playwright/test, ADMIN_EMAIL, ADMIN_PASSWORD, createToken(), expectToday(), login(), mcpCall()

### Community 58 - "app-shell.tsx"
Cohesion: 0.12
Nodes (21): AppShell(), find(), HIT_ICONS, MORE, PAGES, SETTINGS, ShellFeatures, WITH_TIMER_BUTTON (+13 more)

### Community 59 - "event-sheet.tsx"
Cohesion: 0.40
Nodes (4): Bracket, Connecting, What is copied, When

### Community 60 - "ApiError"
Cohesion: 0.09
Nodes (48): SettingsInput, allowedEvents(), TimerConfig, ApiError, doneClientId(), logDoneBlocks(), replaceDoneTime(), unlogDoneBlocks() (+40 more)

### Community 61 - "(app)/layout.tsx"
Cohesion: 0.27
Nodes (10): @las-vejas/field@^0.3.0, @las-vejas/field, AppLayout(), dynamic, CatalogProvider(), ClaudeStatusProvider(), UserProvider(), loadCatalog() (+2 more)

### Community 62 - "AI assistants (MCP)"
Cohesion: 0.18
Nodes (10): AI assistants (MCP), claude.ai and Claude Desktop, Claude Code and other CLI clients, How OAuth works (for client developers), Naming things, Permissions (scopes), Resources, Security (+2 more)

### Community 63 - "topics/page.tsx"
Cohesion: 0.38
Nodes (9): metadata, TopicsPage(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), listPapers() (+1 more)

### Community 64 - "Quiz"
Cohesion: 0.18
Nodes (10): Drawings, Formatting, maths, graphs and drawings, Getting quizzes, Graphs, Maths, Quiz, Results and stats, Taking a quiz (+2 more)

### Community 65 - "upload-client.ts"
Cohesion: 0.25
Nodes (9): heic2any@^0.0.4, heic2any, isHeic(), prepareFile(), put(), toJpeg(), UploadedFile, uploadFile() (+1 more)

### Community 66 - "[...path]/route.ts"
Cohesion: 0.29
Nodes (6): DELETE, dynamic, GET, PATCH, POST, PUT

### Community 67 - "lib/quiz.ts"
Cohesion: 0.40
Nodes (8): attemptTotals(), buildAttemptOrder(), displayedToOriginal(), markMcq(), OrderEntry, seededRandom(), shuffle(), answerQuestion()

### Community 68 - "vitest"
Cohesion: 0.25
Nodes (5): vitest, checkQuestionRelations(), csTopic, kinematics, physics

### Community 69 - "app"
Cohesion: 0.29
Nodes (7): build, env_file, ports, restart, context, secrets, app

### Community 70 - "Study timer"
Cohesion: 0.20
Nodes (9): Alerts, Daily goal and streak, Modes, Offline, Sessions, Stats, Study timer, Tags (+1 more)

### Community 71 - "question-dialog.tsx"
Cohesion: 0.15
Nodes (37): @hookform/resolvers, react-hook-form, Defaults, emptyValues(), QuestionDialogApi, QuestionDialogContext, QuestionForm(), readLastUsed() (+29 more)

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

### Community 76 - "compileExpression"
Cohesion: 0.46
Nodes (8): compileExpression(), expr(), power(), primary(), term(), unary(), expression, tokenize()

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

### Community 83 - "MistakeTypeValue"
Cohesion: 0.29
Nodes (7): DraftItem, FormValues, Logged, MistakeTypeValue, ExportData, Insights, StatQuestion

### Community 84 - "attempt/[id]/page.tsx"
Cohesion: 0.67
Nodes (3): AttemptPage(), metadata, getAttempt()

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
- **8 isolated node(s):** `RFC-6749`, `RFC-7009`, `RFC-7591`, `RFC-5545`, `RFC-8414` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 665 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `progress/page.tsx`, `question-dialog.tsx`, `Button`, `connections-panel.tsx`, `vitest`, `csv.ts`, `requireUser`, `dependencies`, `oauth.ts`, `api.ts`, `timer-provider.tsx`, `users-table.tsx`, `package.json`, `tests/[id]/page.tsx`, `server-only`, `profile-menu.tsx`, `calendar-view.tsx`, `next`, `db.ts`, `docs.ts`, `auth.ts`, `offline-timer.ts`, `settings/page.tsx`, `(app)/page.tsx`, `app-shell.tsx`, `(app)/layout.tsx`, `topics/page.tsx`, `question-dialog.tsx`, `attempt/[id]/page.tsx`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **What connects `RFC-6749`, `RFC-7009`, `RFC-7591` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `progress/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11879432624113476 - nodes in this community are weakly interconnected._
- **Why does `ApiError` connect `ApiError` to `data.ts`, `services/files.ts`, `services/calendar.ts`, `marking.ts`, `lib/quiz.ts`, `validation.ts`, `requireUser`, `oauth.ts`, `api.ts`, `auth.ts`, `tests/[id]/page.tsx`, `server-only`, `attempt/[id]/page.tsx`, `(app)/page.tsx`, `db.ts`, `services/quiz.ts`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `question-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1204644412191582 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `services/calendar.ts` to `data.ts`, `services/files.ts`, `marking.ts`, `question-dialog.tsx`, `csv.ts`, `validation.ts`, `dependencies`, `api.ts`, `auth.ts`, `package.json`, `tests/[id]/page.tsx`, `ApiError`, `quiz-figures.ts`, `server-only`, `getBaseUrl`, `schemas/quiz.ts`, `db.ts`, `services/quiz.ts`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `services/files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09254901960784313 - nodes in this community are weakly interconnected._