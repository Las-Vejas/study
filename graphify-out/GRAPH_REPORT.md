# Graph Report - study  (2026-12-28)

## Corpus Check
- 359 files · ~153,131 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .example 1, .toml 1)

## Summary
- 2257 nodes · 7625 edges · 115 communities (105 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7e522321`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- topics/[id]/page.tsx
- question-dialog.tsx
- services/recall.ts
- question-dialog.tsx
- schemas/inbox.ts
- server-only
- lucide-react
- (app)/page.tsx
- csv.ts
- tests/[id]/page.tsx
- dependencies
- oauth.ts
- api.ts
- ops/study.ts
- Input
- package.json
- api
- "User"
- lib/study.ts
- insights.ts
- charts.tsx
- profile-menu.tsx
- api.ts
- next
- getBaseUrl
- services/files.ts
- (app)/layout.tsx
- helpers.ts
- tasks.ts
- zod
- services/quiz.ts
- docs.ts
- data.ts
- Routes
- services/calendar.ts
- topic-combobox.tsx
- cn
- components.json
- lib/bracket-topics.ts
- auth.ts
- validation.ts
- stats.ts
- Tools
- compilerOptions
- quiz-figures.ts
- Prompt: Pivot Study Tracker into a study companion
- services/bracket.ts
- calendar-dates.ts
- idb-queue.ts
- tests.ts
- app-shell.tsx
- Field
- scripts
- Study Tracker
- Section
- proxy.ts
- timer-provider.tsx
- event-sheet.tsx
- lib/timer.ts
- quiz-markdown.tsx
- AI assistants (MCP)
- topics/page.tsx
- Quiz
- upload-client.ts
- authorize/page.tsx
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
- vitest
- index.ts
- services/timer.ts
- mini-player.tsx
- stats.test.ts
- bank/page.tsx
- MistakeTypeValue
- Recall
- getCurrentUser

## God Nodes (most connected - your core abstractions)
1. `Button()` - 136 edges
2. `ApiError` - 130 edges
3. `api()` - 109 edges
4. `next` - 107 edges
5. `react` - 82 edges
6. `Input()` - 57 edges
7. `lucide-react` - 54 edges
8. `server-only` - 54 edges
9. `requireUser()` - 53 edges
10. `db` - 52 edges

## Surprising Connections (you probably didn't know these)
- `10. Data model (propose, then build)` --references--> `CalendarEvent`  [INFERRED]
  prompts/pivot-study-companion.md → src/lib/calendar-ui.ts
- `op()` --calls--> `defineOp()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/server/ops/types.ts
- `createPaper()` --calls--> `ApiError`  [EXTRACTED]
  src/server/data.ts → src/server/api.ts
- `AuthorizeRequest` --references--> `Scope`  [EXTRACTED]
  src/server/oauth.ts → src/lib/scopes.ts
- `adminSetUserQuota()` --calls--> `ApiError`  [EXTRACTED]
  src/server/services/admin-storage.ts → src/server/api.ts

## Import Cycles
- None detected.

## Communities (115 total, 10 thin omitted)

### Community 0 - "topics/[id]/page.tsx"
Cohesion: 0.27
Nodes (12): metadata, QuestionsPage(), metadata, TopicDetailPage(), Pager(), NewQuestionButton(), MISTAKE_LABELS, pageOf() (+4 more)

### Community 1 - "question-dialog.tsx"
Cohesion: 0.11
Nodes (39): sonner, DataPage(), metadata, AdminExtras(), Stat(), ImportExport(), ImportResponse, QuizMarkdown() (+31 more)

### Community 2 - "services/recall.ts"
Cohesion: 0.12
Nodes (27): folderOf(), GAP_MS, matchSubject(), RECALL_KEY, recallConnectSchema, recallFoldersSchema, RecallSession, RecallTime (+19 more)

### Community 3 - "question-dialog.tsx"
Cohesion: 0.11
Nodes (44): @hookform/resolvers, react-hook-form, metadata, SettingsPage(), Defaults, emptyValues(), QuestionDialogApi, QuestionDialogContext (+36 more)

### Community 4 - "schemas/inbox.ts"
Cohesion: 0.13
Nodes (24): refineFigures(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingItemSchema, markingSubmitSchema, TASK_KINDS (+16 more)

### Community 5 - "server-only"
Cohesion: 0.07
Nodes (41): @prisma/client@^6.19.3, db, main(), nameFromEmail(), @prisma/client, server-only, POST, dynamic (+33 more)

### Community 6 - "lucide-react"
Cohesion: 0.12
Nodes (44): lucide-react, CatalogContext, useCatalog(), DocsNav(), hrefFor(), FileViewer(), ViewerFile, UploadButton() (+36 more)

### Community 7 - "(app)/page.tsx"
Cohesion: 0.16
Nodes (26): metadata, TodayPage(), metadata, TimerPage(), AutoSync(), CalendarView(), EventChip(), Amount() (+18 more)

### Community 8 - "csv.ts"
Cohesion: 0.08
Nodes (29): fflate@^0.8.3, papaparse@^5.7.1, fflate, papaparse, POST, createdAtSchema, CSV_COLUMNS, CsvColumn (+21 more)

### Community 9 - "tests/[id]/page.tsx"
Cohesion: 0.21
Nodes (17): metadata, TestPage(), metadata, Row(), TestsPage(), day(), GRID, SubjectSeries (+9 more)

### Community 10 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, aws4fetch@^1.0.20, class-variance-authority@^0.7.1, @hookform/resolvers@^7.0.9, lucide-react@^1.83.0, next@16.4.6, radix-ui@^1.8.1, react@19.3.0 (+11 more)

### Community 11 - "oauth.ts"
Cohesion: 0.12
Nodes (27): RFC-6749, RFC-7009, RFC-7591, GET, POST, POST(), POST(), POST() (+19 more)

### Community 12 - "api.ts"
Cohesion: 0.10
Nodes (33): @modelcontextprotocol/sdk@^1.32.2, @modelcontextprotocol/sdk, DELETE, dynamic, GET, handle(), POST, RFC-9728 (+25 more)

### Community 13 - "ops/study.ts"
Cohesion: 0.13
Nodes (25): dateTime(), id(), optionalDateTime(), optionalText(), qBool, qInt(), subjectRef, topicRef (+17 more)

### Community 14 - "Input"
Cohesion: 0.13
Nodes (44): react, DocsLayout(), CreateUserDialog(), SetPasswordDialog(), BlockDialog(), save(), View, EventDialog() (+36 more)

### Community 15 - "package.json"
Cohesion: 0.08
Nodes (33): eslintConfig, devDependencies, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, @playwright/test@^1.65.1, prisma@^6.19.3, tailwindcss@4.3.3 (+25 more)

### Community 16 - "api"
Cohesion: 0.07
Nodes (57): ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, StorageAdmin(), saveLimits(), saveUser() (+49 more)

### Community 17 - ""User""
Cohesion: 0.05
Nodes (71): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+63 more)

### Community 18 - "lib/study.ts"
Cohesion: 0.22
Nodes (17): BLOCK_DONE_RATIO, BlockStatus, blockStatus(), dailySeries(), goalProgress(), missingBlockTime(), plannedVsActual(), SessionLike (+9 more)

### Community 19 - "insights.ts"
Cohesion: 0.24
Nodes (12): addDays(), computeInsights(), computeStreak(), daysBetween(), InsightQuestion, TopicChange, aggregate(), percent() (+4 more)

### Community 20 - "charts.tsx"
Cohesion: 0.14
Nodes (26): metadata, ProgressPage(), VIEWS, Axis(), BarPoint, Bars(), edge(), Grow() (+18 more)

### Community 21 - "profile-menu.tsx"
Cohesion: 0.24
Nodes (8): next-themes@^0.4.6, next-themes, metadata, RootLayout(), viewport, PwaRegister(), ThemeProvider(), Toaster()

### Community 22 - "api.ts"
Cohesion: 0.12
Nodes (24): Ctx, DELETE, DELETE, dynamic, GET, PATCH, POST, PUT (+16 more)

### Community 23 - "next"
Cohesion: 0.11
Nodes (25): nextConfig, next, FilePage(), metadata, FilesPage(), metadata, metadata, NewTaskPage() (+17 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.11
Nodes (19): RFC-8414, dynamic, GET(), dynamic, GET(), GET(), GET(), GET() (+11 more)

### Community 25 - "services/files.ts"
Cohesion: 0.17
Nodes (28): adminSetStorageLimits(), assertTest(), cleanupPending(), confirmUpload(), createUpload(), DEFAULT_MAX_FILE_BYTES, DEFAULT_QUOTA_BYTES, fileContent() (+20 more)

### Community 26 - "(app)/layout.tsx"
Cohesion: 0.24
Nodes (11): AppLayout(), dynamic, AppShell(), find(), CatalogProvider(), ClaudeContext, ClaudeStatusProvider(), UserProvider() (+3 more)

### Community 27 - "helpers.ts"
Cohesion: 0.19
Nodes (8): port, @playwright/test, ADMIN_EMAIL, ADMIN_PASSWORD, createToken(), expectToday(), login(), mcpCall()

### Community 28 - "tasks.ts"
Cohesion: 0.22
Nodes (17): hasMarkScheme(), submitMarking(), cancelTask(), createTask(), failTask(), getTask(), getTaskRow(), HOW_TO (+9 more)

### Community 29 - "zod"
Cohesion: 0.18
Nodes (15): zod, storageLimitsSchema, userQuotaSchema, ALLOWED_MIME_TYPES, fileListSchema, filePagesSchema, fileUpdateSchema, MAX_PAGES_PER_CALL (+7 more)

### Community 30 - "services/quiz.ts"
Cohesion: 0.10
Nodes (36): BankQuestion, clientId, answerSchema, attemptStartSchema, checkFiguresIn(), checkQuestion(), DIFFICULTIES, extractedSaveSchema (+28 more)

### Community 31 - "docs.ts"
Cohesion: 0.15
Nodes (17): react-markdown@^10.1.0, remark-gfm@^4.0.1, react-markdown, remark-gfm, GET(), DocsHome(), metadata, DocPage() (+9 more)

### Community 32 - "data.ts"
Cohesion: 0.12
Nodes (29): assertQuestionRelations(), assertQuestionTest(), createPaper(), createQuestion(), deletePaper(), deleteQuestion(), deleteSubject(), deleteTopic() (+21 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "services/calendar.ts"
Cohesion: 0.07
Nodes (49): RFC-5545, availabilitySchema, BLOCK_STATUSES, blockCreateSchema, blockDeleteSchema, blockFields, blockUpdateSchema, boundary (+41 more)

### Community 35 - "topic-combobox.tsx"
Cohesion: 0.14
Nodes (21): cmdk@^1.1.1, cmdk, TimeZonePicker(), TopicCombobox(), Command(), CommandEmpty(), CommandGroup(), CommandInput() (+13 more)

### Community 36 - "cn"
Cohesion: 0.10
Nodes (11): cn@^0.5.2, class-variance-authority, cn, radix-ui, badgeVariants, ScrollArea(), ScrollBar(), ToggleGroupContext (+3 more)

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "lib/bracket-topics.ts"
Cohesion: 0.20
Nodes (13): bracketTopics(), bracketTopicsSchema, BUNDLED, TopicLists, topicListsFrom(), physicsTopics, SEED_SUBJECTS, SeedSubject (+5 more)

### Community 39 - "auth.ts"
Cohesion: 0.17
Nodes (15): CalendarPage(), metadata, metadata, PlanPage(), metadata, SubjectsPage(), dynamic, metadata (+7 more)

### Community 40 - "validation.ts"
Cohesion: 0.07
Nodes (31): adminUserCreateSchema, adminUserUpdateSchema, changePasswordSchema, colour, emailSchema, loginSchema, optionalPercent, paperUpdateSchema (+23 more)

### Community 41 - "stats.ts"
Cohesion: 0.14
Nodes (17): COMMAND_WORDS, QUESTION_SOURCE_LABELS, QUESTION_SOURCES, QuestionSourceValue, SESSION_MAX_AGE_SECONDS, WEAK_TOPIC_COUNT, WEAK_TOPIC_MIN_QUESTIONS, Aggregate (+9 more)

### Community 42 - "Tools"
Cohesion: 0.11
Nodes (19): Calendar, Claude inbox, Data, Docs, Files, Marking, Papers, Question log (+11 more)

### Community 43 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 44 - "quiz-figures.ts"
Cohesion: 0.13
Nodes (23): axis, checkFigures(), CompiledExpression, compileExpression(), expr(), power(), primary(), term() (+15 more)

### Community 45 - "Prompt: Pivot Study Tracker into a study companion"
Cohesion: 0.12
Nodes (16): 10. Data model (propose, then build), 11. Docs, superadmin, deployment, 12. Tests and quality checks, 1. Study timer, 2. Calendar and planning, 3. Tests and results, 4. Files (S3-compatible storage), 5. AI marking and extraction through MCP ("Claude inbox") (+8 more)

### Community 46 - "services/bracket.ts"
Cohesion: 0.13
Nodes (30): BRACKET_KEY, BracketAnswer, bracketConnectSchema, bracketMeSchema, bracketPageSchema, changesTo(), clientIdOf(), entryFrom() (+22 more)

### Community 47 - "calendar-dates.ts"
Cohesion: 0.28
Nodes (13): navigate(), step(), rangeFor(), addMonthsKey(), formatKey(), keyToUtc(), monthGridKeys(), monthStartKey() (+5 more)

### Community 48 - "idb-queue.ts"
Cohesion: 0.16
Nodes (14): send(), SyncManager(), notifyQueueChanged(), QUEUE_EVENT, queueStore(), run(), SYNC_EVENT, memoryStore() (+6 more)

### Community 49 - "tests.ts"
Cohesion: 0.16
Nodes (19): GradeBoundary, gradeFor(), parseBoundaries(), TEST_KINDS, TestKindValue, TestLike, testTotals(), assertTopics() (+11 more)

### Community 50 - "app-shell.tsx"
Cohesion: 0.16
Nodes (13): @las-vejas/field@^0.3.0, @las-vejas/field, HIT_ICONS, MORE, PAGES, SETTINGS, ShellFeatures, WITH_TIMER_BUTTON (+5 more)

### Community 52 - "Field"
Cohesion: 0.32
Nodes (3): clamp(), Field, Strips()

### Community 54 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, build:seed, db:deploy, db:migrate, db:seed, dev, docs:gen (+8 more)

### Community 55 - "Study Tracker"
Cohesion: 0.13
Nodes (14): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+6 more)

### Community 56 - "Section"
Cohesion: 0.13
Nodes (23): metadata, TaskPage(), InboxPage(), metadata, TaskList, TaskRows(), NotFound(), metadata (+15 more)

### Community 57 - "proxy.ts"
Cohesion: 0.18
Nodes (14): SESSION_COOKIE, createSessionToken(), encoder, getSessionSecret(), hmacKey(), verifySessionToken(), config, isPublic() (+6 more)

### Community 58 - "timer-provider.tsx"
Cohesion: 0.22
Nodes (12): OfflineContext, alertText(), TimerContext, TimerProvider(), onStart(), notificationsSupported(), notify(), playChime() (+4 more)

### Community 59 - "event-sheet.tsx"
Cohesion: 0.40
Nodes (4): Bracket, Connecting, What is copied, When

### Community 60 - "lib/timer.ts"
Cohesion: 0.17
Nodes (18): TimerApi, computeTimerState(), advance(), ms(), Phase, phaseAt(), phaseDuration(), TimerConfig (+10 more)

### Community 61 - "quiz-markdown.tsx"
Cohesion: 0.12
Nodes (22): katex@^0.19.1, rehype-katex@^7.0.1, remark-breaks@^4.0.0, remark-math@^6.0.0, katex, rehype-katex, remark-breaks, remark-math (+14 more)

### Community 62 - "AI assistants (MCP)"
Cohesion: 0.18
Nodes (10): AI assistants (MCP), claude.ai and Claude Desktop, Claude Code and other CLI clients, How OAuth works (for client developers), Naming things, Permissions (scopes), Resources, Security (+2 more)

### Community 63 - "topics/page.tsx"
Cohesion: 0.30
Nodes (12): metadata, TopicsPage(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), missingTopics() (+4 more)

### Community 64 - "Quiz"
Cohesion: 0.18
Nodes (10): Drawings, Formatting, maths, graphs and drawings, Getting quizzes, Graphs, Maths, Quiz, Results and stats, Taking a quiz (+2 more)

### Community 65 - "upload-client.ts"
Cohesion: 0.25
Nodes (9): heic2any@^0.0.4, heic2any, isHeic(), prepareFile(), put(), toJpeg(), UploadedFile, uploadFile() (+1 more)

### Community 66 - "authorize/page.tsx"
Cohesion: 0.20
Nodes (11): LoginForm(), onSubmit(), LoginPage(), metadata, AuthorizePage(), dynamic, metadata, metadata (+3 more)

### Community 67 - "ConfirmDialog"
Cohesion: 0.30
Nodes (11): ConfirmDialog(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader() (+3 more)

### Community 68 - "timezone.ts"
Cohesion: 0.23
Nodes (12): pad(), toDateInput(), formatDate(), formatter(), formatters, formatWith(), isValidTimeZone(), offsetMs() (+4 more)

### Community 69 - "app"
Cohesion: 0.29
Nodes (7): build, env_file, ports, restart, context, secrets, app

### Community 70 - "Study timer"
Cohesion: 0.20
Nodes (9): Alerts, Daily goal and streak, Modes, Offline, Sessions, Stats, Study timer, Tags (+1 more)

### Community 71 - "pdf.ts"
Cohesion: 0.29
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
Cohesion: 0.19
Nodes (18): onSubmit(), PracticeButtons(), make(), saveAnswer(), ActionResult, labels(), offline(), offlineAware() (+10 more)

### Community 84 - "lib/quiz.ts"
Cohesion: 0.21
Nodes (13): AttemptPage(), metadata, attemptTotals(), buildAttemptOrder(), displayedToOriginal(), markMcq(), OrderEntry, seededRandom() (+5 more)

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
Cohesion: 0.25
Nodes (5): vitest, checkQuestionRelations(), csTopic, kinematics, physics

### Community 106 - "index.ts"
Cohesion: 0.09
Nodes (21): lines, Topic, cell(), flags(), GROUPS, prompts, routes, tools (+13 more)

### Community 107 - "services/timer.ts"
Cohesion: 0.23
Nodes (23): allowedEvents(), ApiError, replaceDoneTime(), assertStudyBlock(), assertSubjectTopic(), isUniqueViolation(), setupSubjects(), createSession() (+15 more)

### Community 108 - "mini-player.tsx"
Cohesion: 0.39
Nodes (6): ClockDigits(), MiniPlayer(), useTimer(), formatClock(), MODE_LABELS, describeTimer()

### Community 109 - "stats.test.ts"
Cohesion: 0.25
Nodes (6): lastWeek, now, questions, subjects, thisWeek, topics

### Community 110 - "bank/page.tsx"
Cohesion: 0.38
Nodes (6): BankPage(), metadata, stripQuizMarkdown(), DIFFICULTY_LABELS, ORIGIN_LABELS, listQuizQuestions()

### Community 111 - "MistakeTypeValue"
Cohesion: 0.29
Nodes (7): DraftItem, FormValues, Logged, MistakeTypeValue, ExportData, Insights, StatQuestion

### Community 112 - "Recall"
Cohesion: 0.33
Nodes (5): Connecting, Recall, Subjects, What counts as a session, When

### Community 113 - "getCurrentUser"
Cohesion: 0.83
Nodes (3): POST(), cookieOptions(), getCurrentUser

## Knowledge Gaps
- **8 isolated node(s):** `RFC-6749`, `RFC-7009`, `RFC-7591`, `RFC-9728`, `RFC-8414` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 687 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `topics/[id]/page.tsx`, `question-dialog.tsx`, `question-dialog.tsx`, `server-only`, `lucide-react`, `(app)/page.tsx`, `csv.ts`, `tests/[id]/page.tsx`, `dependencies`, `oauth.ts`, `Input`, `package.json`, `api`, `charts.tsx`, `profile-menu.tsx`, `api.ts`, `(app)/layout.tsx`, `docs.ts`, `auth.ts`, `idb-queue.ts`, `app-shell.tsx`, `Section`, `proxy.ts`, `timer-provider.tsx`, `topics/page.tsx`, `authorize/page.tsx`, `lib/quiz.ts`, `mini-player.tsx`, `bank/page.tsx`, `getCurrentUser`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **What connects `RFC-6749`, `RFC-7009`, `RFC-7591` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `question-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10586811857229281 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Input` to `question-dialog.tsx`, `question-dialog.tsx`, `lucide-react`, `(app)/page.tsx`, `dependencies`, `package.json`, `api`, `charts.tsx`, `profile-menu.tsx`, `next`, `(app)/layout.tsx`, `topic-combobox.tsx`, `cn`, `auth.ts`, `idb-queue.ts`, `app-shell.tsx`, `Field`, `Section`, `timer-provider.tsx`, `quiz-markdown.tsx`, `topics/page.tsx`, `authorize/page.tsx`, `ConfirmDialog`, `dropdown-menu.tsx`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `services/recall.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12298387096774194 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `services/recall.ts`, `question-dialog.tsx`, `schemas/inbox.ts`, `server-only`, `csv.ts`, `dependencies`, `api.ts`, `ops/study.ts`, `package.json`, `api.ts`, `getBaseUrl`, `services/files.ts`, `tasks.ts`, `services/quiz.ts`, `data.ts`, `services/calendar.ts`, `lib/bracket-topics.ts`, `validation.ts`, `quiz-figures.ts`, `services/bracket.ts`, `tests.ts`, `services/timer.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `question-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11312764670296431 - nodes in this community are weakly interconnected._