# Graph Report - study  (2026-12-17)

## Corpus Check
- 328 files · ~135,064 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .example 1, .toml 1)

## Summary
- 2099 nodes · 7335 edges · 93 communities (87 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6c26d944`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- services/timer.ts
- question-dialog.tsx
- services/files.ts
- mcp.ts
- db.ts
- Card
- new-task-form.tsx
- offline-timer.ts
- csv.ts
- auth.ts
- dependencies
- oauth.ts
- login/route.ts
- calendar-view.tsx
- timer-provider.tsx
- package.json
- CardDescription
- "User"
- tests.ts
- computeTimerState
- mastery-section.tsx
- profile-menu.tsx
- services/calendar.ts
- api
- getBaseUrl
- timezone.ts
- refs.ts
- next
- Button
- api.ts
- ApiError
- cn
- data.ts
- Routes
- zod
- command.tsx
- timer-panel.tsx
- components.json
- docs.ts
- quiz-taker.tsx
- next
- offline-banner.tsx
- Tools
- compilerOptions
- helpers.ts
- Prompt: Pivot Study Tracker into a study companion
- getCurrentUser
- study-charts.tsx
- offline-timer.ts
- toggle-group.tsx
- quiz-figures.ts
- quiz-markdown.tsx
- scripts
- Study Tracker
- recharts
- event-sheet.tsx
- AI assistants (MCP)
- Quiz
- upload-client.ts
- (app)/layout.tsx
- grades.ts
- subject-presets.ts
- app
- Study timer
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
- AGENTS.md
- docker-entrypoint.sh
- new-migration.sh

## God Nodes (most connected - your core abstractions)
1. `Button()` - 135 edges
2. `ApiError` - 120 edges
3. `api()` - 103 edges
4. `next` - 103 edges
5. `Card()` - 81 edges
6. `CardContent()` - 77 edges
7. `react` - 77 edges
8. `CardHeader()` - 75 edges
9. `CardTitle()` - 75 edges
10. `CardDescription()` - 71 edges

## Surprising Connections (you probably didn't know these)
- `10. Data model (propose, then build)` --references--> `CalendarEvent`  [INFERRED]
  prompts/pivot-study-companion.md → src/lib/calendar-ui.ts
- `op()` --calls--> `defineOp()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/server/ops/types.ts
- `createPaper()` --calls--> `ApiError`  [EXTRACTED]
  src/server/data.ts → src/server/api.ts
- `adminSetUserQuota()` --calls--> `ApiError`  [EXTRACTED]
  src/server/services/admin-storage.ts → src/server/api.ts
- `deleteTest()` --calls--> `ApiError`  [EXTRACTED]
  src/server/services/tests.ts → src/server/api.ts

## Import Cycles
- 2-file cycle: `src/components/today/today-extras.tsx -> src/components/today/today-inbox.tsx -> src/components/today/today-extras.tsx`

## Communities (93 total, 6 thin omitted)

### Community 0 - "services/timer.ts"
Cohesion: 0.24
Nodes (20): allowedEvents(), assertStudyBlock(), assertSubjectTopic(), isUniqueViolation(), createSession(), deleteSession(), focusedSeconds(), getSession() (+12 more)

### Community 1 - "question-dialog.tsx"
Cohesion: 0.14
Nodes (38): @hookform/resolvers, react-hook-form, Defaults, emptyValues(), QuestionDialogContext, QuestionForm(), readLastUsed(), TextField() (+30 more)

### Community 2 - "services/files.ts"
Cohesion: 0.11
Nodes (38): CACHE_DIR, cachedPdf(), exists(), forgetPdf(), pdfPageCount(), pdfText(), pruneCache(), renderPdfPage() (+30 more)

### Community 3 - "mcp.ts"
Cohesion: 0.07
Nodes (52): @modelcontextprotocol/sdk, DELETE, dynamic, GET, handle(), POST, RFC-9728, DELETE (+44 more)

### Community 4 - "db.ts"
Cohesion: 0.08
Nodes (46): DraftBanner(), TodayInbox(), refineFigures(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingItemSchema (+38 more)

### Community 5 - "Card"
Cohesion: 0.13
Nodes (45): Stat(), metadata, TaskPage(), metadata, TodayPage(), metadata, TimerPage(), AuthorizePage() (+37 more)

### Community 6 - "new-task-form.tsx"
Cohesion: 0.15
Nodes (34): lucide-react, DocsLayout(), CatalogContext, useCatalog(), DocsNav(), hrefFor(), FileViewer(), ViewerFile (+26 more)

### Community 7 - "offline-timer.ts"
Cohesion: 0.16
Nodes (14): send(), SyncManager(), notifyQueueChanged(), QUEUE_EVENT, queueStore(), run(), SYNC_EVENT, memoryStore() (+6 more)

### Community 8 - "csv.ts"
Cohesion: 0.05
Nodes (42): createdAtSchema, CSV_COLUMNS, CsvColumn, CsvRow, describe(), ImportResult, ImportRowError, importRows() (+34 more)

### Community 9 - "auth.ts"
Cohesion: 0.11
Nodes (37): CalendarPage(), metadata, metadata, PlanPage(), DataPage(), metadata, FilePage(), metadata (+29 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (33): dependencies, aws4fetch@^1.0.20, cmdk@^1.1.1, cn@^0.5.2, fflate@^0.8.3, @hookform/resolvers@^7.0.9, lucide-react@^1.83.0, @modelcontextprotocol/sdk@^1.32.2 (+25 more)

### Community 11 - "oauth.ts"
Cohesion: 0.14
Nodes (23): RFC-6749, RFC-7009, RFC-7591, GET, POST, POST(), POST(), POST() (+15 more)

### Community 12 - "login/route.ts"
Cohesion: 0.14
Nodes (25): db, main(), nameFromEmail(), DELETE, POST, PATCH, DELETE, DUMMY_HASH (+17 more)

### Community 13 - "calendar-view.tsx"
Cohesion: 0.19
Nodes (19): sonner, BlockDialog(), save(), View, Plan, start(), save(), SessionRow (+11 more)

### Community 14 - "timer-provider.tsx"
Cohesion: 0.15
Nodes (28): AdminUserRow, CreateUserDialog(), Pending, SetPasswordDialog(), AskClaudeButton(), PROMPTS, ClaudeContext, useClaudeConnected() (+20 more)

### Community 15 - "package.json"
Cohesion: 0.08
Nodes (33): eslintConfig, devDependencies, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, @playwright/test@^1.65.1, prisma@^6.19.3, tailwindcss@4.3.3 (+25 more)

### Community 16 - "CardDescription"
Cohesion: 0.12
Nodes (39): ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, metadata, TestPage(), ActivityChart() (+31 more)

### Community 17 - ""User""
Cohesion: 0.06
Nodes (69): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+61 more)

### Community 18 - "tests.ts"
Cohesion: 0.11
Nodes (29): availabilitySchema, BLOCK_STATUSES, blockCreateSchema, blockDeleteSchema, blockFields, blockUpdateSchema, boundary, planContextSchema (+21 more)

### Community 19 - "computeTimerState"
Cohesion: 0.15
Nodes (15): TimerApi, computeTimerState(), advance(), ms(), phaseAt(), phaseDuration(), TimerConfig, TimerEvent (+7 more)

### Community 20 - "mastery-section.tsx"
Cohesion: 0.13
Nodes (31): metadata, ProgressPage(), VIEWS, metadata, QuestionsPage(), metadata, Row(), TestsPage() (+23 more)

### Community 21 - "profile-menu.tsx"
Cohesion: 0.08
Nodes (37): next-themes@^0.4.6, next-themes, metadata, RootLayout(), viewport, zalando, listeners, read() (+29 more)

### Community 22 - "services/calendar.ts"
Cohesion: 0.11
Nodes (31): RFC-5545, blockStatus(), plannedVsActual(), acceptPlan(), assertTest(), blockInclude, BlockRow, blockView() (+23 more)

### Community 23 - "api"
Cohesion: 0.13
Nodes (18): onSubmit(), submit(), submit(), changeRole(), TaskActions(), act(), save(), onSubmit() (+10 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.11
Nodes (18): RFC-8414, dynamic, GET(), dynamic, GET(), GET(), GET(), GET() (+10 more)

### Community 25 - "timezone.ts"
Cohesion: 0.05
Nodes (71): vitest, CalendarView(), navigate(), step(), rangeFor(), DraftItem, FormValues, QuestionDialogApi (+63 more)

### Community 26 - "refs.ts"
Cohesion: 0.43
Nodes (7): Plain, resolvePaper(), resolveRefs(), resolveSubject(), resolveTask(), resolveTopic(), topicById()

### Community 27 - "next"
Cohesion: 0.22
Nodes (16): FilesPage(), metadata, metadata, NewTaskPage(), FileList(), FileRow, FileOption, TestFiles() (+8 more)

### Community 28 - "Button"
Cohesion: 0.19
Nodes (18): NotFound(), ConfirmDialog(), DeleteQuizButton(), NewTestButton(), TestHeaderActions(), TestDialog(), AlertDialog(), AlertDialogAction() (+10 more)

### Community 29 - "api.ts"
Cohesion: 0.10
Nodes (23): server-only, dynamic, POST, Ctx, GET, Ctx, DELETE, POST (+15 more)

### Community 30 - "ApiError"
Cohesion: 0.09
Nodes (46): attemptTotals(), buildAttemptOrder(), displayedToOriginal(), markMcq(), OrderEntry, seededRandom(), shuffle(), answerSchema (+38 more)

### Community 31 - "cn"
Cohesion: 0.11
Nodes (13): cn, radix-ui, react, LoginForm(), LoginPage(), metadata, NUMBER_FIELDS, StudySettings (+5 more)

### Community 32 - "data.ts"
Cohesion: 0.07
Nodes (48): metadata, SubjectsPage(), metadata, TopicsPage(), dynamic, metadata, WelcomePage(), SettingsTabs() (+40 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "zod"
Cohesion: 0.08
Nodes (40): zod, storageLimitsSchema, userQuotaSchema, clientId, dateTime(), id(), optionalDateTime(), optionalText() (+32 more)

### Community 35 - "command.tsx"
Cohesion: 0.16
Nodes (19): TimeZonePicker(), TopicCombobox(), Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList() (+11 more)

### Community 36 - "timer-panel.tsx"
Cohesion: 0.17
Nodes (19): ClockDigits(), MiniPlayer(), BlockOption, readLast(), Ring(), Settings, TimerPanel(), onStart() (+11 more)

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "docs.ts"
Cohesion: 0.09
Nodes (25): cell(), flags(), GROUPS, prompts, routes, tools, GET(), DocsHome() (+17 more)

### Community 39 - "quiz-taker.tsx"
Cohesion: 0.53
Nodes (5): QuizMarkdown(), Attempt, AttemptQuestion, OptionList(), QuizTaker()

### Community 40 - "next"
Cohesion: 0.13
Nodes (12): nextConfig, next, metadata, SettingsPage(), metadata, ConnectionItem, ConnectionsPanel(), CopyField() (+4 more)

### Community 41 - "offline-banner.tsx"
Cohesion: 0.70
Nodes (4): OfflineBanner(), subscribe(), useOnline(), pendingCount()

### Community 42 - "Tools"
Cohesion: 0.11
Nodes (19): Calendar, Claude inbox, Data, Docs, Files, Marking, Papers, Question log (+11 more)

### Community 43 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 44 - "helpers.ts"
Cohesion: 0.20
Nodes (7): port, @playwright/test, ADMIN_EMAIL, ADMIN_PASSWORD, createToken(), login(), mcpCall()

### Community 45 - "Prompt: Pivot Study Tracker into a study companion"
Cohesion: 0.12
Nodes (16): 10. Data model (propose, then build), 11. Docs, superadmin, deployment, 12. Tests and quality checks, 1. Study timer, 2. Calendar and planning, 3. Tests and results, 4. Files (S3-compatible storage), 5. AI marking and extraction through MCP ("Claude inbox") (+8 more)

### Community 46 - "getCurrentUser"
Cohesion: 0.15
Nodes (23): POST, POST(), SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, createSessionToken(), encoder, getSessionSecret(), hmacKey() (+15 more)

### Community 47 - "study-charts.tsx"
Cohesion: 0.83
Nodes (3): dayLabel(), StudyBars(), Tip()

### Community 48 - "offline-timer.ts"
Cohesion: 0.17
Nodes (20): onSubmit(), PracticeButtons(), make(), saveAnswer(), ActionResult, labels(), offline(), offlineAware() (+12 more)

### Community 49 - "toggle-group.tsx"
Cohesion: 0.33
Nodes (7): class-variance-authority@^0.7.1, class-variance-authority, ToggleGroup(), ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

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
Nodes (15): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+7 more)

### Community 56 - "recharts"
Cohesion: 0.19
Nodes (10): recharts@^3.11.2, recharts, ChartPoint, TooltipBox(), TrendChart(), TrendPoint, weekLabel(), fmt() (+2 more)

### Community 59 - "event-sheet.tsx"
Cohesion: 0.17
Nodes (17): AppShell(), isActive(), MAIN_NAV, MOBILE_TABS, MORE_NAV, NavItem, NavLink(), ShellFeatures (+9 more)

### Community 62 - "AI assistants (MCP)"
Cohesion: 0.17
Nodes (10): AI assistants (MCP), claude.ai and Claude Desktop, Claude Code and other CLI clients, How OAuth works (for client developers), Naming things, Permissions (scopes), Resources, Security (+2 more)

### Community 64 - "Quiz"
Cohesion: 0.18
Nodes (10): Drawings, Formatting, maths, graphs and drawings, Getting quizzes, Graphs, Maths, Quiz, Results and stats, Taking a quiz (+2 more)

### Community 65 - "upload-client.ts"
Cohesion: 0.25
Nodes (9): heic2any@^0.0.4, heic2any, isHeic(), prepareFile(), put(), toJpeg(), UploadedFile, uploadFile() (+1 more)

### Community 66 - "(app)/layout.tsx"
Cohesion: 0.21
Nodes (13): AppLayout(), dynamic, CatalogProvider(), ClaudeStatusProvider(), UserProvider(), SettingsInput, loadCatalog(), DEFAULT_SETTINGS (+5 more)

### Community 67 - "grades.ts"
Cohesion: 0.27
Nodes (9): GradeBoundary, gradeFor(), parseBoundaries(), TEST_KIND_LABELS, TEST_KINDS, TestKindValue, TestLike, testTotals() (+1 more)

### Community 68 - "subject-presets.ts"
Cohesion: 0.23
Nodes (8): @prisma/client, physicsTopics, SEED_SUBJECTS, SeedSubject, CUSTOM_SUBJECT_COLOURS, SUBJECT_PRESETS, SubjectPreset, subjects

### Community 69 - "app"
Cohesion: 0.20
Nodes (10): build, depends_on, env_file, ports, restart, condition, db, minio-init (+2 more)

### Community 70 - "Study timer"
Cohesion: 0.20
Nodes (9): Alerts, Daily goal and streak, Modes, Offline, Sessions, Stats, Study timer, Tags (+1 more)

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
Cohesion: 0.40
Nodes (4): services, volumes, miniodata, pgdata

### Community 95 - "healthcheck"
Cohesion: 0.40
Nodes (5): healthcheck, interval, retries, test, timeout

### Community 96 - "Files"
Cohesion: 0.40
Nodes (4): Deleting and backups, Files, Uploading, Viewing

### Community 97 - "Offline and the app"
Cohesion: 0.40
Nodes (4): How syncing works, Install it, Offline and the app, What works offline

## Knowledge Gaps
- **8 isolated node(s):** `RFC-6749`, `RFC-7009`, `RFC-7591`, `RFC-5545`, `RFC-8414` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 634 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `question-dialog.tsx`, `mcp.ts`, `db.ts`, `Card`, `new-task-form.tsx`, `offline-timer.ts`, `auth.ts`, `dependencies`, `oauth.ts`, `login/route.ts`, `calendar-view.tsx`, `timer-provider.tsx`, `package.json`, `CardDescription`, `mastery-section.tsx`, `profile-menu.tsx`, `api`, `next`, `Button`, `api.ts`, `cn`, `data.ts`, `timer-panel.tsx`, `docs.ts`, `quiz-taker.tsx`, `getCurrentUser`, `event-sheet.tsx`, `(app)/layout.tsx`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **What connects `RFC-6749`, `RFC-7009`, `RFC-7591` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `question-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13918439716312056 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `data.ts`, `question-dialog.tsx`, `services/files.ts`, `mcp.ts`, `db.ts`, `services/timer.ts`, `csv.ts`, `dependencies`, `login/route.ts`, `package.json`, `quiz-figures.ts`, `tests.ts`, `services/calendar.ts`, `getBaseUrl`, `api.ts`, `ApiError`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `services/files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11416490486257928 - nodes in this community are weakly interconnected._
- **Why does `react` connect `cn` to `question-dialog.tsx`, `Card`, `new-task-form.tsx`, `offline-timer.ts`, `auth.ts`, `dependencies`, `calendar-view.tsx`, `timer-provider.tsx`, `package.json`, `CardDescription`, `mastery-section.tsx`, `profile-menu.tsx`, `Button`, `data.ts`, `command.tsx`, `timer-panel.tsx`, `quiz-taker.tsx`, `next`, `offline-banner.tsx`, `getCurrentUser`, `toggle-group.tsx`, `quiz-markdown.tsx`, `event-sheet.tsx`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `mcp.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0679563492063492 - nodes in this community are weakly interconnected._