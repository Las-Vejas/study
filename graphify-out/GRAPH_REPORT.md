# Graph Report - study-field-sheet  (2026-12-28)

## Corpus Check
- 331 files · ~138,305 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .example 1, .toml 1)

## Summary
- 2110 nodes · 7094 edges · 107 communities (97 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7c7de1f6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- lib/timer.ts
- Input
- services/files.ts
- (app)/page.tsx
- marking.ts
- Section
- timer-screen.tsx
- insights.ts
- csv.ts
- next
- dependencies
- oauth.ts
- server-only
- question-dialog.tsx
- users-table.tsx
- package.json
- tests/[id]/page.tsx
- "User"
- services/calendar.ts
- api.ts
- progress/page.tsx
- app/layout.tsx
- tasks.ts
- Button
- getBaseUrl
- calendar-view.tsx
- ApiError
- files/page.tsx
- vitest
- admin-users.ts
- services/quiz.ts
- react
- data.ts
- Routes
- ops/study.ts
- command.tsx
- app-shell.tsx
- components.json
- docs.ts
- scopes.ts
- validation.ts
- Field
- Tools
- compilerOptions
- helpers.ts
- Prompt: Pivot Study Tracker into a study companion
- auth.ts
- stats.ts
- offline-client.ts
- (app)/layout.tsx
- quiz-figures.ts
- quiz-markdown.tsx
- scripts
- README.md
- questions-table.tsx
- gen-docs.ts
- offline-timer.ts
- topics/page.tsx
- services/timer.ts
- ops/files.ts
- AI assistants (MCP)
- lib/quiz.ts
- Quiz
- docs/page.tsx
- welcome/page.tsx
- toggle-group.tsx
- subject-presets.ts
- app
- Study timer
- MistakeTypeValue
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
- [...path]/route.ts
- offline-banner.tsx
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
- avatar.tsx

## God Nodes (most connected - your core abstractions)
1. `Button()` - 130 edges
2. `ApiError` - 120 edges
3. `next` - 103 edges
4. `api()` - 103 edges
5. `react` - 79 edges
6. `lucide-react` - 53 edges
7. `Input()` - 53 edges
8. `requireUser()` - 53 edges
9. `db` - 50 edges
10. `server-only` - 48 edges

## Surprising Connections (you probably didn't know these)
- `10. Data model (propose, then build)` --references--> `CalendarEvent`  [INFERRED]
  prompts/pivot-study-companion.md → src/lib/calendar-ui.ts
- `op()` --calls--> `defineOp()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/server/ops/types.ts
- `main()` --calls--> `hashPassword()`  [EXTRACTED]
  prisma/seed.ts → src/lib/password.ts
- `main()` --calls--> `createStarterSubjects()`  [EXTRACTED]
  prisma/seed.ts → src/lib/starter.ts
- `saveLimits()` --calls--> `api()`  [EXTRACTED]
  src/components/admin/storage-admin.tsx → src/lib/client-api.ts

## Import Cycles
- None detected.

## Communities (107 total, 10 thin omitted)

### Community 0 - "lib/timer.ts"
Cohesion: 0.17
Nodes (18): TimerApi, computeTimerState(), advance(), ms(), Phase, phaseAt(), phaseDuration(), TimerConfig (+10 more)

### Community 1 - "Input"
Cohesion: 0.10
Nodes (55): @hookform/resolvers, react-hook-form, AdminExtras(), Stat(), TextField(), AvailabilityEditor(), DAYS, WEEKDAY (+47 more)

### Community 2 - "services/files.ts"
Cohesion: 0.13
Nodes (35): CACHE_DIR, cachedPdf(), exists(), forgetPdf(), pdfPageCount(), pdfText(), pruneCache(), renderPdfPage() (+27 more)

### Community 3 - "(app)/page.tsx"
Cohesion: 0.18
Nodes (20): CalendarPage(), metadata, InboxPage(), metadata, TaskList, TaskRows(), metadata, TodayPage() (+12 more)

### Community 4 - "marking.ts"
Cohesion: 0.10
Nodes (28): metadata, refineFigures(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingItemSchema, markingSubmitSchema (+20 more)

### Community 5 - "Section"
Cohesion: 0.41
Nodes (8): Amount(), GoalSummary(), TodayProgress, PlannedVsActual(), dayLabel(), StudyTimeSection(), Section(), formatDuration()

### Community 6 - "timer-screen.tsx"
Cohesion: 0.14
Nodes (37): DocsLayout(), CatalogContext, useCatalog(), DocsNav(), hrefFor(), FileViewer(), ViewerFile, UploadButton() (+29 more)

### Community 7 - "insights.ts"
Cohesion: 0.25
Nodes (11): addDays(), computeInsights(), computeStreak(), daysBetween(), InsightQuestion, TopicChange, aggregate(), percent() (+3 more)

### Community 8 - "csv.ts"
Cohesion: 0.10
Nodes (24): MISTAKE_TYPES, createdAtSchema, CSV_COLUMNS, CsvColumn, CsvRow, describe(), ImportResult, ImportRowError (+16 more)

### Community 9 - "next"
Cohesion: 0.08
Nodes (30): nextConfig, next, DataPage(), metadata, TaskPage(), NotFound(), metadata, QuestionsPage() (+22 more)

### Community 10 - "dependencies"
Cohesion: 0.05
Nodes (37): dependencies, aws4fetch@^1.0.20, cmdk@^1.1.1, cn@^0.5.2, fflate@^0.8.3, heic2any@^0.0.4, @hookform/resolvers@^7.0.9, katex@^0.19.1 (+29 more)

### Community 11 - "oauth.ts"
Cohesion: 0.15
Nodes (21): RFC-6749, RFC-7009, RFC-7591, GET, POST, POST(), POST(), POST() (+13 more)

### Community 12 - "server-only"
Cohesion: 0.13
Nodes (26): @modelcontextprotocol/sdk, server-only, zod, hasScope(), buildMcpServer(), MCP_INSTRUCTIONS, ok(), registerPrompts() (+18 more)

### Community 13 - "question-dialog.tsx"
Cohesion: 0.11
Nodes (34): AttemptPage(), metadata, Meter(), Defaults, emptyValues(), QuestionDialogContext, QuestionForm(), onSubmit() (+26 more)

### Community 14 - "users-table.tsx"
Cohesion: 0.13
Nodes (40): sonner, AdminUserRow, CreateUserDialog(), Pending, SetPasswordDialog(), BlockDialog(), save(), EventDialog() (+32 more)

### Community 15 - "package.json"
Cohesion: 0.08
Nodes (32): eslintConfig, devDependencies, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, prisma@^6.19.3, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3 (+24 more)

### Community 16 - "tests/[id]/page.tsx"
Cohesion: 0.17
Nodes (27): ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, metadata, TestPage(), StorageAdmin() (+19 more)

### Community 17 - ""User""
Cohesion: 0.06
Nodes (69): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+61 more)

### Community 18 - "services/calendar.ts"
Cohesion: 0.05
Nodes (71): RFC-5545, dynamic, GET(), metadata, PlanPage(), PlanReview(), decide(), GradeBoundary (+63 more)

### Community 19 - "api.ts"
Cohesion: 0.14
Nodes (19): POST, GET, PATCH, Ctx, DELETE, POST, fieldErrors(), profileSchema (+11 more)

### Community 20 - "progress/page.tsx"
Cohesion: 0.13
Nodes (28): metadata, ProgressPage(), VIEWS, Axis(), BarPoint, Bars(), edge(), Grow() (+20 more)

### Community 21 - "app/layout.tsx"
Cohesion: 0.24
Nodes (8): next-themes@^0.4.6, next-themes, metadata, RootLayout(), viewport, PwaRegister(), ThemeProvider(), Toaster()

### Community 22 - "tasks.ts"
Cohesion: 0.16
Nodes (18): @prisma/client, shellFeatures(), cancelTask(), createTask(), failTask(), getTask(), getTaskRow(), HOW_TO (+10 more)

### Community 23 - "Button"
Cohesion: 0.07
Nodes (48): LoginForm(), onSubmit(), LoginPage(), metadata, metadata, OfflinePage(), submit(), submit() (+40 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.12
Nodes (17): RFC-8414, DELETE, dynamic, GET, handle(), POST, RFC-9728, dynamic (+9 more)

### Community 25 - "calendar-view.tsx"
Cohesion: 0.07
Nodes (52): metadata, TimerPage(), CalendarView(), navigate(), step(), EventChip(), rangeFor(), View (+44 more)

### Community 26 - "ApiError"
Cohesion: 0.29
Nodes (11): ApiError, Plain, resolvePaper(), resolveRefs(), resolveSubject(), resolveTask(), resolveTopic(), topicById() (+3 more)

### Community 27 - "files/page.tsx"
Cohesion: 0.12
Nodes (26): FilePage(), metadata, FilesPage(), metadata, metadata, NewTaskPage(), FileList(), FileRow (+18 more)

### Community 28 - "vitest"
Cohesion: 0.15
Nodes (8): vitest, checkQuestionRelations(), ALLOWLIST, root, serviceModules(), csTopic, kinematics, physics

### Community 29 - "admin-users.ts"
Cohesion: 0.15
Nodes (22): db, main(), nameFromEmail(), DELETE, POST, DELETE, DUMMY_HASH, hashPassword() (+14 more)

### Community 30 - "services/quiz.ts"
Cohesion: 0.08
Nodes (45): BankPage(), metadata, BankQuestion, stripQuizMarkdown(), answerSchema, attemptStartSchema, checkFiguresIn(), checkQuestion() (+37 more)

### Community 31 - "react"
Cohesion: 0.14
Nodes (12): cn, lucide-react, radix-ui, react, PROMPTS, ClaudeContext, useClaudeConnected(), CopyPrompt() (+4 more)

### Community 32 - "data.ts"
Cohesion: 0.15
Nodes (21): SubjectInput, assertQuestionRelations(), assertQuestionTest(), createPaper(), createQuestion(), deletePaper(), deleteQuestion(), deleteSubject() (+13 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "ops/study.ts"
Cohesion: 0.12
Nodes (27): saveAnswer(), clientId, dateTime(), optionalDateTime(), optionalText(), qBool, subjectRef, text() (+19 more)

### Community 35 - "command.tsx"
Cohesion: 0.16
Nodes (19): TimeZonePicker(), TopicCombobox(), Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList() (+11 more)

### Community 36 - "app-shell.tsx"
Cohesion: 0.14
Nodes (17): AppShell(), find(), HIT_ICONS, MORE, PAGES, SETTINGS, ShellFeatures, WITH_TIMER_BUTTON (+9 more)

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "docs.ts"
Cohesion: 0.20
Nodes (12): GET(), DocPage(), generateMetadata(), GET(), GET(), DOCS, DocSlug, findDoc() (+4 more)

### Community 39 - "scopes.ts"
Cohesion: 0.15
Nodes (20): AuthorizePage(), dynamic, metadata, DEFAULT_SCOPES, effectiveScopes(), isScope(), normaliseScopes(), parseScopeParam() (+12 more)

### Community 40 - "validation.ts"
Cohesion: 0.08
Nodes (26): adminUserCreateSchema, adminUserUpdateSchema, changePasswordSchema, colour, emailSchema, loginSchema, optionalPercent, paperUpdateSchema (+18 more)

### Community 41 - "Field"
Cohesion: 0.32
Nodes (3): clamp(), Field, Strips()

### Community 42 - "Tools"
Cohesion: 0.11
Nodes (19): Calendar, Claude inbox, Data, Docs, Files, Marking, Papers, Question log (+11 more)

### Community 43 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 44 - "helpers.ts"
Cohesion: 0.18
Nodes (9): @playwright/test@^1.65.1, port, @playwright/test, ADMIN_EMAIL, ADMIN_PASSWORD, createToken(), expectToday(), login() (+1 more)

### Community 45 - "Prompt: Pivot Study Tracker into a study companion"
Cohesion: 0.12
Nodes (16): 10. Data model (propose, then build), 11. Docs, superadmin, deployment, 12. Tests and quality checks, 1. Study timer, 2. Calendar and planning, 3. Tests and results, 4. Files (S3-compatible storage), 5. AI marking and extraction through MCP ("Claude inbox") (+8 more)

### Community 46 - "auth.ts"
Cohesion: 0.10
Nodes (27): POST, POST(), dynamic, Ctx, Ctx, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, createSessionToken() (+19 more)

### Community 47 - "stats.ts"
Cohesion: 0.13
Nodes (18): WEAK_TOPIC_COUNT, Aggregate, computeStats(), groupBy(), StatQuestion, Stats, StatSubject, StatTopic (+10 more)

### Community 48 - "offline-client.ts"
Cohesion: 0.17
Nodes (15): send(), SyncManager(), notifyQueueChanged(), queueStore(), requestSync(), run(), SYNC_EVENT, enqueue() (+7 more)

### Community 49 - "(app)/layout.tsx"
Cohesion: 0.20
Nodes (13): @las-vejas/field@^0.3.0, @las-vejas/field, AppLayout(), dynamic, CatalogProvider(), ClaudeStatusProvider(), UserProvider(), SettingsInput (+5 more)

### Community 50 - "quiz-figures.ts"
Cohesion: 0.15
Nodes (15): axis, checkFigures(), CompiledExpression, CONSTANTS, FIGURES_GUIDE, finite, FUNCTIONS, GraphSpec (+7 more)

### Community 52 - "quiz-markdown.tsx"
Cohesion: 0.20
Nodes (14): COLOURS, FigureError(), fmt(), niceStep(), PAD, padRange(), QuizDrawing(), QuizGraph() (+6 more)

### Community 54 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:seed, db:deploy, db:migrate, db:seed, dev, docs:gen (+7 more)

### Community 55 - "README.md"
Cohesion: 0.13
Nodes (14): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+6 more)

### Community 56 - "questions-table.tsx"
Cohesion: 0.17
Nodes (20): metadata, Row(), metadata, TopicDetailPage(), day(), GRID, SubjectSeries, TestChart() (+12 more)

### Community 57 - "gen-docs.ts"
Cohesion: 0.25
Nodes (8): cell(), flags(), GROUPS, prompts, routes, tools, PROMPTS, uploadFile()

### Community 58 - "offline-timer.ts"
Cohesion: 0.26
Nodes (11): ActionResult, labels(), offline(), offlineAware(), OfflineContext, OfflineTimerAction, online(), withState() (+3 more)

### Community 59 - "topics/page.tsx"
Cohesion: 0.38
Nodes (9): metadata, TopicsPage(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), listPapers() (+1 more)

### Community 60 - "services/timer.ts"
Cohesion: 0.33
Nodes (14): allowedEvents(), assertStudyBlock(), isUniqueViolation(), createSession(), timerConfigFrom(), conflict(), eventTime(), getTimer() (+6 more)

### Community 61 - "ops/files.ts"
Cohesion: 0.14
Nodes (19): storageLimitsSchema, userQuotaSchema, id(), qInt(), ALLOWED_MIME_TYPES, fileListSchema, filePagesSchema, fileUpdateSchema (+11 more)

### Community 62 - "AI assistants (MCP)"
Cohesion: 0.18
Nodes (10): AI assistants (MCP), claude.ai and Claude Desktop, Claude Code and other CLI clients, How OAuth works (for client developers), Naming things, Permissions (scopes), Resources, Security (+2 more)

### Community 63 - "lib/quiz.ts"
Cohesion: 0.40
Nodes (8): attemptTotals(), buildAttemptOrder(), displayedToOriginal(), markMcq(), OrderEntry, seededRandom(), shuffle(), answerQuestion()

### Community 64 - "Quiz"
Cohesion: 0.18
Nodes (10): Drawings, Formatting, maths, graphs and drawings, Getting quizzes, Graphs, Maths, Quiz, Results and stats, Taking a quiz (+2 more)

### Community 65 - "docs/page.tsx"
Cohesion: 0.28
Nodes (7): react-markdown@^10.1.0, remark-gfm@^4.0.1, react-markdown, remark-gfm, DocsHome(), metadata, Markdown()

### Community 66 - "welcome/page.tsx"
Cohesion: 0.31
Nodes (7): metadata, SubjectsPage(), dynamic, metadata, WelcomePage(), listSubjects(), listSubjectPresets()

### Community 67 - "toggle-group.tsx"
Cohesion: 0.33
Nodes (6): class-variance-authority@^0.7.1, class-variance-authority, ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 68 - "subject-presets.ts"
Cohesion: 0.25
Nodes (7): physicsTopics, SEED_SUBJECTS, SeedSubject, CUSTOM_SUBJECT_COLOURS, SUBJECT_PRESETS, SubjectPreset, subjects

### Community 69 - "app"
Cohesion: 0.29
Nodes (7): build, env_file, ports, restart, context, secrets, app

### Community 70 - "Study timer"
Cohesion: 0.20
Nodes (9): Alerts, Daily goal and streak, Modes, Offline, Sessions, Stats, Study timer, Tags (+1 more)

### Community 71 - "MistakeTypeValue"
Cohesion: 0.29
Nodes (7): DraftItem, FormValues, QuestionDialogApi, MistakeTypeValue, ExportData, Insights, QuestionRow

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

### Community 83 - "[...path]/route.ts"
Cohesion: 0.29
Nodes (6): DELETE, dynamic, GET, PATCH, POST, PUT

### Community 84 - "offline-banner.tsx"
Cohesion: 0.53
Nodes (5): OfflineBanner(), subscribe(), useOnline(), QUEUE_EVENT, pendingCount()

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
- **8 isolated node(s):** `../tsconfig.json`, `RFC-8414`, `RFC-9728`, `RFC-9728`, `RFC-7591` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 650 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Input`, `(app)/page.tsx`, `marking.ts`, `timer-screen.tsx`, `dependencies`, `oauth.ts`, `server-only`, `question-dialog.tsx`, `users-table.tsx`, `package.json`, `tests/[id]/page.tsx`, `services/calendar.ts`, `api.ts`, `progress/page.tsx`, `app/layout.tsx`, `Button`, `calendar-view.tsx`, `files/page.tsx`, `admin-users.ts`, `services/quiz.ts`, `react`, `app-shell.tsx`, `docs.ts`, `scopes.ts`, `auth.ts`, `offline-client.ts`, `(app)/layout.tsx`, `questions-table.tsx`, `topics/page.tsx`, `docs/page.tsx`, `welcome/page.tsx`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **What connects `../tsconfig.json`, `RFC-8414`, `RFC-9728` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Input` be split into smaller, more focused modules?**
  _Cohesion score 0.09552017771195853 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `Input`, `(app)/page.tsx`, `timer-screen.tsx`, `next`, `dependencies`, `question-dialog.tsx`, `users-table.tsx`, `package.json`, `tests/[id]/page.tsx`, `progress/page.tsx`, `app/layout.tsx`, `Button`, `calendar-view.tsx`, `command.tsx`, `Field`, `auth.ts`, `offline-client.ts`, `quiz-markdown.tsx`, `questions-table.tsx`, `topics/page.tsx`, `toggle-group.tsx`, `offline-banner.tsx`, `tooltip.tsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `services/files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12560975609756098 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `server-only` to `data.ts`, `Input`, `ops/study.ts`, `services/files.ts`, `marking.ts`, `scopes.ts`, `csv.ts`, `validation.ts`, `dependencies`, `package.json`, `quiz-figures.ts`, `services/calendar.ts`, `api.ts`, `admin-users.ts`, `tasks.ts`, `services/timer.ts`, `ops/files.ts`, `services/quiz.ts`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `marking.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10317460317460317 - nodes in this community are weakly interconnected._