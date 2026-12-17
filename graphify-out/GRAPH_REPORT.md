# Graph Report - study  (2026-12-17)

## Corpus Check
- 331 files · ~135,353 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .example 1, .toml 1)

## Summary
- 2103 nodes · 7337 edges · 105 communities (97 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c5bd477c`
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
- @prisma/client
- calendar-ui.ts
- timer-provider.tsx
- package.json
- CardDescription
- "User"
- services/calendar.ts
- computeTimerState
- mastery-section.tsx
- sessions-list.tsx
- inbox/[id]/page.tsx
- api
- getBaseUrl
- lib/study.ts
- refs.ts
- next
- Button
- db.ts
- ApiError
- cn
- data.ts
- Routes
- zod
- command.tsx
- timer-provider.tsx
- components.json
- docs.ts
- api.ts
- validation.ts
- offline-banner.tsx
- Tools
- compilerOptions
- helpers.ts
- Prompt: Pivot Study Tracker into a study companion
- getCurrentUser
- stats.ts
- offline-timer.ts
- toggle-group.tsx
- quiz-figures.ts
- quiz-markdown.tsx
- scripts
- Study Tracker
- recharts
- calendar-view.tsx
- insights.ts
- event-sheet.tsx
- app/layout.tsx
- pdf.ts
- AI assistants (MCP)
- SubjectPicker
- Quiz
- upload-client.ts
- (app)/layout.tsx
- topics/page.tsx
- subject-presets.ts
- app
- Study timer
- use-accent.ts
- db
- minio
- Claude inbox
- Deploying on Orchard
- Textarea
- Your account
- Progress and insights
- Getting started
- Subjects, topics and papers
- Superadmin
- sw.js
- lib/quiz.ts
- question-rules.test.ts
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
- constants.ts
- CLAUDE.md
- AGENTS.md
- docker-entrypoint.sh
- new-migration.sh
- .claude/CLAUDE.md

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
- `main()` --calls--> `createStarterSubjects()`  [EXTRACTED]
  prisma/seed.ts → src/lib/starter.ts
- `ctx()` --calls--> `effectiveScopes()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/lib/scopes.ts
- `createPaper()` --calls--> `ApiError`  [EXTRACTED]
  src/server/data.ts → src/server/api.ts

## Import Cycles
- 2-file cycle: `src/components/today/today-extras.tsx -> src/components/today/today-inbox.tsx -> src/components/today/today-extras.tsx`

## Communities (105 total, 8 thin omitted)

### Community 0 - "services/timer.ts"
Cohesion: 0.24
Nodes (20): allowedEvents(), assertStudyBlock(), assertSubjectTopic(), isUniqueViolation(), createSession(), deleteSession(), focusedSeconds(), getSession() (+12 more)

### Community 1 - "question-dialog.tsx"
Cohesion: 0.13
Nodes (40): @hookform/resolvers, react-hook-form, sonner, Defaults, emptyValues(), QuestionDialogContext, QuestionForm(), readLastUsed() (+32 more)

### Community 2 - "services/files.ts"
Cohesion: 0.13
Nodes (33): ALLOWED_MIME_TYPES, fileListSchema, filePagesSchema, fileUpdateSchema, MAX_PAGES_PER_CALL, uploadCreateSchema, adminSetStorageLimits(), assertTest() (+25 more)

### Community 3 - "mcp.ts"
Cohesion: 0.12
Nodes (24): @modelcontextprotocol/sdk, DELETE, dynamic, GET, handle(), POST, RFC-9728, hasScope() (+16 more)

### Community 4 - "db.ts"
Cohesion: 0.09
Nodes (39): refineFigures(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingItemSchema, markingSubmitSchema, TASK_KINDS (+31 more)

### Community 5 - "Card"
Cohesion: 0.12
Nodes (49): Stat(), TaskPage(), metadata, TodayPage(), SettingsPage(), metadata, TimerPage(), AuthorizePage() (+41 more)

### Community 6 - "new-task-form.tsx"
Cohesion: 0.13
Nodes (32): DocsLayout(), CatalogContext, useCatalog(), DocsNav(), hrefFor(), FileViewer(), ViewerFile, Draft (+24 more)

### Community 7 - "offline-timer.ts"
Cohesion: 0.18
Nodes (10): send(), SyncManager(), SYNC_EVENT, memoryStore(), QueuedWrite, QueueStore, replayQueue(), ReplayResult (+2 more)

### Community 8 - "csv.ts"
Cohesion: 0.10
Nodes (25): POST, createdAtSchema, CSV_COLUMNS, CsvColumn, CsvRow, describe(), ImportResult, ImportRowError (+17 more)

### Community 9 - "auth.ts"
Cohesion: 0.12
Nodes (26): CalendarPage(), metadata, metadata, PlanPage(), DataPage(), metadata, FilePage(), metadata (+18 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (32): dependencies, aws4fetch@^1.0.20, cmdk@^1.1.1, cn@^0.5.2, fflate@^0.8.3, @hookform/resolvers@^7.0.9, lucide-react@^1.83.0, @modelcontextprotocol/sdk@^1.32.2 (+24 more)

### Community 11 - "oauth.ts"
Cohesion: 0.13
Nodes (28): RFC-6749, RFC-7009, RFC-7591, GET, POST, POST(), POST(), POST() (+20 more)

### Community 12 - "@prisma/client"
Cohesion: 0.25
Nodes (9): db, main(), nameFromEmail(), @prisma/client, POST, hashPassword(), scrypt, verifyPassword() (+1 more)

### Community 13 - "calendar-ui.ts"
Cohesion: 0.33
Nodes (5): 10. Data model (propose, then build), Plan, BLOCK_STATUS_CLASSES, BlockItem, CalendarEvent

### Community 14 - "timer-provider.tsx"
Cohesion: 0.15
Nodes (41): AdminUserRow, CreateUserDialog(), Pending, SetPasswordDialog(), BlockDialog(), save(), AskClaudeButton(), PROMPTS (+33 more)

### Community 15 - "package.json"
Cohesion: 0.07
Nodes (34): eslintConfig, devDependencies, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, @playwright/test@^1.65.1, prisma@^6.19.3, tailwindcss@4.3.3 (+26 more)

### Community 16 - "CardDescription"
Cohesion: 0.16
Nodes (28): ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, TestPage(), ActivityChart(), StorageAdmin() (+20 more)

### Community 17 - ""User""
Cohesion: 0.06
Nodes (69): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+61 more)

### Community 18 - "services/calendar.ts"
Cohesion: 0.05
Nodes (65): RFC-5545, GradeBoundary, gradeFor(), parseBoundaries(), TEST_KIND_LABELS, TEST_KINDS, TestKindValue, TestLike (+57 more)

### Community 19 - "computeTimerState"
Cohesion: 0.16
Nodes (19): TimerApi, computeTimerState(), advance(), MODE_LABELS, ms(), Phase, phaseAt(), phaseDuration() (+11 more)

### Community 20 - "mastery-section.tsx"
Cohesion: 0.13
Nodes (35): NotFound(), metadata, QuestionsPage(), metadata, QuizPage(), metadata, metadata, Row() (+27 more)

### Community 21 - "sessions-list.tsx"
Cohesion: 0.17
Nodes (22): UsersTable(), Avatar(), initials(), ProfileMenu(), SubjectsManager(), SessionRow, SessionsList(), DropdownMenu() (+14 more)

### Community 22 - "inbox/[id]/page.tsx"
Cohesion: 0.22
Nodes (12): metadata, InboxPage(), metadata, TaskList, TaskRows(), DraftBanner(), TodayInbox(), TASK_KIND_LABELS (+4 more)

### Community 23 - "api"
Cohesion: 0.07
Nodes (32): onSubmit(), saveLimits(), saveUser(), submit(), submit(), confirmPending(), patch(), decide() (+24 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.14
Nodes (13): RFC-8414, dynamic, GET(), metadata, GET(), GET(), GET(), RFC-9728 (+5 more)

### Community 25 - "lib/study.ts"
Cohesion: 0.15
Nodes (24): pad(), toDateInput(), BLOCK_DONE_RATIO, BlockStatus, blockStatus(), dailySeries(), goalProgress(), plannedVsActual() (+16 more)

### Community 26 - "refs.ts"
Cohesion: 0.29
Nodes (11): ApiError, Plain, resolvePaper(), resolveRefs(), resolveSubject(), resolveTask(), resolveTopic(), topicById() (+3 more)

### Community 27 - "next"
Cohesion: 0.13
Nodes (20): nextConfig, lucide-react, next, FilesPage(), metadata, metadata, NewTaskPage(), metadata (+12 more)

### Community 28 - "Button"
Cohesion: 0.26
Nodes (12): ConfirmDialog(), DeleteQuizButton(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter() (+4 more)

### Community 29 - "db.ts"
Cohesion: 0.12
Nodes (20): server-only, dynamic, Ctx, DELETE, Ctx, DELETE, createStarterSubjects(), assertNotLastSuperadmin() (+12 more)

### Community 30 - "ApiError"
Cohesion: 0.10
Nodes (37): answerSchema, attemptStartSchema, checkFiguresIn(), checkQuestion(), DIFFICULTY_LABELS, extractedSaveSchema, generationContextSchema, practiceSchema (+29 more)

### Community 31 - "cn"
Cohesion: 0.10
Nodes (14): radix-ui@^1.8.1, cn, radix-ui, react, LoginForm(), LoginPage(), metadata, NUMBER_FIELDS (+6 more)

### Community 32 - "data.ts"
Cohesion: 0.15
Nodes (21): assertQuestionRelations(), assertQuestionTest(), createPaper(), createQuestion(), deletePaper(), deleteQuestion(), deleteSubject(), deleteTopic() (+13 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "zod"
Cohesion: 0.08
Nodes (41): zod, storageLimitsSchema, userQuotaSchema, clientId, dateTime(), id(), optionalDateTime(), optionalText() (+33 more)

### Community 35 - "command.tsx"
Cohesion: 0.18
Nodes (17): QuestionDialogApi, TimeZonePicker(), OfflineContext, TopicCombobox(), Command(), CommandEmpty(), CommandGroup(), CommandInput() (+9 more)

### Community 36 - "timer-provider.tsx"
Cohesion: 0.24
Nodes (14): BlockOption, readLast(), Ring(), Settings, TimerPanel(), onStart(), alertText(), TimerContext (+6 more)

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "docs.ts"
Cohesion: 0.07
Nodes (33): cell(), flags(), GROUPS, prompts, routes, tools, GET(), dynamic (+25 more)

### Community 39 - "api.ts"
Cohesion: 0.11
Nodes (27): Ctx, DELETE, POST, DELETE, dynamic, GET, PATCH, POST (+19 more)

### Community 40 - "validation.ts"
Cohesion: 0.07
Nodes (24): GET, PATCH, QUESTION_SOURCES, DEFAULT_SCOPES, adminUserCreateSchema, adminUserUpdateSchema, colour, emailSchema (+16 more)

### Community 41 - "offline-banner.tsx"
Cohesion: 0.53
Nodes (5): OfflineBanner(), subscribe(), useOnline(), QUEUE_EVENT, pendingCount()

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
Nodes (15): 11. Docs, superadmin, deployment, 12. Tests and quality checks, 1. Study timer, 2. Calendar and planning, 3. Tests and results, 4. Files (S3-compatible storage), 5. AI marking and extraction through MCP ("Claude inbox"), 6. Quiz (+7 more)

### Community 46 - "getCurrentUser"
Cohesion: 0.14
Nodes (24): POST, POST(), SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, DUMMY_HASH, createSessionToken(), encoder, getSessionSecret() (+16 more)

### Community 47 - "stats.ts"
Cohesion: 0.13
Nodes (18): Aggregate, computeStats(), groupBy(), mostCommonMistake(), StatQuestion, Stats, StatSubject, StatTopic (+10 more)

### Community 48 - "offline-timer.ts"
Cohesion: 0.17
Nodes (21): onSubmit(), PracticeButtons(), make(), saveAnswer(), ActionResult, labels(), offline(), offlineAware() (+13 more)

### Community 49 - "toggle-group.tsx"
Cohesion: 0.39
Nodes (6): class-variance-authority@^0.7.1, class-variance-authority, ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 50 - "quiz-figures.ts"
Cohesion: 0.13
Nodes (23): axis, checkFigures(), CompiledExpression, compileExpression(), expr(), power(), primary(), term() (+15 more)

### Community 52 - "quiz-markdown.tsx"
Cohesion: 0.13
Nodes (20): katex@^0.19.1, react-markdown@^10.1.0, remark-gfm@^4.0.1, katex, react-markdown, remark-gfm, COLOURS, FigureError() (+12 more)

### Community 54 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:seed, db:deploy, db:migrate, db:seed, dev, docs:gen (+7 more)

### Community 55 - "Study Tracker"
Cohesion: 0.13
Nodes (15): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+7 more)

### Community 56 - "recharts"
Cohesion: 0.19
Nodes (10): recharts@^3.11.2, recharts, ChartPoint, TooltipBox(), TrendChart(), TrendPoint, weekLabel(), fmt() (+2 more)

### Community 57 - "calendar-view.tsx"
Cohesion: 0.31
Nodes (17): CalendarView(), navigate(), step(), EventChip(), rangeFor(), View, ToggleGroup(), addMonthsKey() (+9 more)

### Community 58 - "insights.ts"
Cohesion: 0.18
Nodes (16): DraftItem, FormValues, MistakeTypeValue, ExportData, addDays(), computeInsights(), computeStreak(), daysBetween() (+8 more)

### Community 59 - "event-sheet.tsx"
Cohesion: 0.16
Nodes (20): AppShell(), isActive(), MAIN_NAV, MOBILE_TABS, MORE_NAV, NavItem, NavLink(), ShellFeatures (+12 more)

### Community 60 - "app/layout.tsx"
Cohesion: 0.20
Nodes (10): next-themes@^0.4.6, next-themes, metadata, RootLayout(), viewport, zalando, PwaRegister(), ThemeProvider() (+2 more)

### Community 61 - "pdf.ts"
Cohesion: 0.29
Nodes (11): CACHE_DIR, cachedPdf(), exists(), forgetPdf(), pdfPageCount(), pdfText(), pruneCache(), renderPdfPage() (+3 more)

### Community 62 - "AI assistants (MCP)"
Cohesion: 0.17
Nodes (10): AI assistants (MCP), claude.ai and Claude Desktop, Claude Code and other CLI clients, How OAuth works (for client developers), Naming things, Permissions (scopes), Resources, Security (+2 more)

### Community 63 - "SubjectPicker"
Cohesion: 0.22
Nodes (11): metadata, SubjectsPage(), dynamic, metadata, WelcomePage(), SubjectPicker(), addCustom(), finish() (+3 more)

### Community 64 - "Quiz"
Cohesion: 0.18
Nodes (10): Drawings, Formatting, maths, graphs and drawings, Getting quizzes, Graphs, Maths, Quiz, Results and stats, Taking a quiz (+2 more)

### Community 65 - "upload-client.ts"
Cohesion: 0.25
Nodes (9): heic2any@^0.0.4, heic2any, isHeic(), prepareFile(), put(), toJpeg(), UploadedFile, uploadFile() (+1 more)

### Community 66 - "(app)/layout.tsx"
Cohesion: 0.18
Nodes (14): AppLayout(), dynamic, CatalogProvider(), ClaudeContext, ClaudeStatusProvider(), UserProvider(), SettingsInput, loadCatalog() (+6 more)

### Community 67 - "topics/page.tsx"
Cohesion: 0.40
Nodes (10): metadata, TopicsPage(), SettingsTabs(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger() (+2 more)

### Community 68 - "subject-presets.ts"
Cohesion: 0.22
Nodes (8): physicsTopics, SEED_SUBJECTS, SeedSubject, CUSTOM_SUBJECT_COLOURS, SUBJECT_PRESETS, SubjectPreset, subjects, SubjectSetupInput

### Community 69 - "app"
Cohesion: 0.20
Nodes (10): build, depends_on, env_file, ports, restart, condition, db, minio-init (+2 more)

### Community 70 - "Study timer"
Cohesion: 0.20
Nodes (9): Alerts, Daily goal and streak, Modes, Offline, Sessions, Stats, Study timer, Tags (+1 more)

### Community 71 - "use-accent.ts"
Cohesion: 0.33
Nodes (10): listeners, read(), subscribe(), useAccent(), ACCENT_STORAGE_KEY, AccentId, ACCENTS, applyAccent() (+2 more)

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

### Community 76 - "Textarea"
Cohesion: 0.29
Nodes (7): InputGroupAddon(), inputGroupAddonVariants, InputGroupButton(), inputGroupButtonVariants, InputGroupInput(), InputGroupTextarea(), Textarea()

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

### Community 83 - "lib/quiz.ts"
Cohesion: 0.40
Nodes (8): attemptTotals(), buildAttemptOrder(), displayedToOriginal(), markMcq(), OrderEntry, seededRandom(), shuffle(), answerQuestion()

### Community 84 - "question-rules.test.ts"
Cohesion: 0.40
Nodes (4): checkQuestionRelations(), csTopic, kinematics, physics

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

### Community 98 - "constants.ts"
Cohesion: 0.40
Nodes (4): COMMAND_WORDS, QUESTION_SOURCE_LABELS, QuestionSourceValue, WEAK_TOPIC_COUNT

## Knowledge Gaps
- **8 isolated node(s):** `RFC-6749`, `RFC-7009`, `RFC-7591`, `RFC-5545`, `RFC-8414` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 638 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `question-dialog.tsx`, `Card`, `new-task-form.tsx`, `offline-timer.ts`, `csv.ts`, `auth.ts`, `dependencies`, `oauth.ts`, `@prisma/client`, `timer-provider.tsx`, `package.json`, `CardDescription`, `mastery-section.tsx`, `sessions-list.tsx`, `inbox/[id]/page.tsx`, `api`, `getBaseUrl`, `Button`, `db.ts`, `cn`, `timer-provider.tsx`, `docs.ts`, `api.ts`, `validation.ts`, `getCurrentUser`, `calendar-view.tsx`, `event-sheet.tsx`, `app/layout.tsx`, `SubjectPicker`, `(app)/layout.tsx`, `topics/page.tsx`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **What connects `RFC-6749`, `RFC-7009`, `RFC-7591` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `question-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13423831070889894 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `data.ts`, `question-dialog.tsx`, `services/files.ts`, `mcp.ts`, `db.ts`, `services/timer.ts`, `docs.ts`, `api.ts`, `csv.ts`, `validation.ts`, `dependencies`, `package.json`, `quiz-figures.ts`, `services/calendar.ts`, `db.ts`, `ApiError`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `services/files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13174603174603175 - nodes in this community are weakly interconnected._
- **Why does `server-only` connect `db.ts` to `services/timer.ts`, `services/files.ts`, `mcp.ts`, `db.ts`, `csv.ts`, `dependencies`, `oauth.ts`, `package.json`, `services/calendar.ts`, `getBaseUrl`, `lib/study.ts`, `refs.ts`, `ApiError`, `data.ts`, `zod`, `docs.ts`, `api.ts`, `getCurrentUser`, `pdf.ts`, `(app)/layout.tsx`, `subject-presets.ts`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `mcp.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12413793103448276 - nodes in this community are weakly interconnected._