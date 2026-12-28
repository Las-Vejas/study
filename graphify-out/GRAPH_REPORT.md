# Graph Report - study  (2026-12-28)

## Corpus Check
- 361 files · ~153,802 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .example 1, .toml 1)

## Summary
- 2266 nodes · 7671 edges · 114 communities (102 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `930dfbd3`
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
- server-only
- importRows
- schemas/calendar.ts
- dependencies
- oauth.ts
- api.ts
- ops/study.ts
- (app)/page.tsx
- package.json
- topics-manager.tsx
- "User"
- lib/study.ts
- tests/[id]/page.tsx
- progress/page.tsx
- profile-menu.tsx
- [...path]/route.ts
- offline-client.ts
- getBaseUrl
- services/files.ts
- app-frame.tsx
- helpers.ts
- tasks.ts
- next
- services/quiz.ts
- docs.ts
- data.ts
- Routes
- block-time.ts
- command.tsx
- components.json
- lib/bracket-topics.ts
- offline-queue.ts
- validation.ts
- constants.ts
- Tools
- compilerOptions
- quiz-figures.ts
- Prompt: Pivot Study Tracker into a study companion
- services/bracket.ts
- calendar-dates.ts
- schemas/quiz.ts
- ApiError
- services/bracket.ts
- gen-docs.ts
- scripts
- Study Tracker
- requireUser
- proxy.ts
- Button
- event-sheet.tsx
- lib/timer.ts
- quiz-markdown.tsx
- AI assistants (MCP)
- topics/page.tsx
- Quiz
- parity.test.ts
- Section
- ConfirmDialog
- timezone.ts
- app
- Study timer
- admin/page.tsx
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
- index.ts
- services/timer.ts
- csv.ts
- toggle-group.tsx
- bank/page.tsx
- Recall
- validation.test.ts

## God Nodes (most connected - your core abstractions)
1. `Button()` - 136 edges
2. `ApiError` - 130 edges
3. `api()` - 109 edges
4. `next` - 109 edges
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
- `adminSetUserQuota()` --calls--> `ApiError`  [EXTRACTED]
  src/server/services/admin-storage.ts → src/server/api.ts
- `ctx()` --calls--> `effectiveScopes()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/lib/scopes.ts

## Import Cycles
- None detected.

## Communities (114 total, 12 thin omitted)

### Community 0 - "topics/[id]/page.tsx"
Cohesion: 0.15
Nodes (24): NotFound(), metadata, QuestionsPage(), metadata, QuizPage(), metadata, TopicDetailPage(), EmptyState() (+16 more)

### Community 1 - "question-dialog.tsx"
Cohesion: 0.11
Nodes (43): lucide-react, react, sonner, AdminExtras(), Stat(), Plan, Draft, DraftReview() (+35 more)

### Community 2 - "services/recall.ts"
Cohesion: 0.11
Nodes (33): addSpan(), firstOutside(), folderOf(), GAP_MS, inSpans(), matchSubject(), RECALL_KEY, recallConnectSchema (+25 more)

### Community 3 - "question-dialog.tsx"
Cohesion: 0.13
Nodes (39): @hookform/resolvers, react-hook-form, Defaults, emptyValues(), QuestionDialogApi, QuestionDialogContext, QuestionForm(), readLastUsed() (+31 more)

### Community 4 - "schemas/inbox.ts"
Cohesion: 0.14
Nodes (19): refineFigures(), id(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingItemSchema, markingSubmitSchema (+11 more)

### Community 5 - "admin-users.ts"
Cohesion: 0.17
Nodes (18): db, main(), nameFromEmail(), @prisma/client, DUMMY_HASH, hashPassword(), scrypt, createStarterSubjects() (+10 more)

### Community 6 - "users-table.tsx"
Cohesion: 0.12
Nodes (41): CatalogContext, useCatalog(), FileViewer(), ViewerFile, UploadButton(), start(), FilePicker(), Kind (+33 more)

### Community 7 - "server-only"
Cohesion: 0.15
Nodes (21): server-only, metadata, TimerPage(), DocsLayout(), dynamic, AppFrame(), CatalogProvider(), ClaudeStatusProvider() (+13 more)

### Community 8 - "importRows"
Cohesion: 0.31
Nodes (3): importRows(), ImportStore, paperSchema

### Community 9 - "schemas/calendar.ts"
Cohesion: 0.11
Nodes (30): RFC-5545, TEST_KINDS, availabilitySchema, BLOCK_STATUSES, blockCreateSchema, blockDeleteSchema, blockFields, blockUpdateSchema (+22 more)

### Community 10 - "dependencies"
Cohesion: 0.05
Nodes (37): dependencies, aws4fetch@^1.0.20, cmdk@^1.1.1, cn@^0.5.2, fflate@^0.8.3, heic2any@^0.0.4, @hookform/resolvers@^7.0.9, katex@^0.19.1 (+29 more)

### Community 11 - "oauth.ts"
Cohesion: 0.17
Nodes (19): RFC-6749, RFC-7009, GET, POST, POST(), POST(), POST(), generateToken() (+11 more)

### Community 12 - "api.ts"
Cohesion: 0.08
Nodes (48): DELETE, dynamic, GET, handle(), POST, RFC-9728, DEFAULT_SCOPES, effectiveScopes() (+40 more)

### Community 13 - "ops/study.ts"
Cohesion: 0.13
Nodes (23): clientId, dateTime(), optionalDateTime(), optionalText(), qBool, subjectRef, text(), topicRef (+15 more)

### Community 14 - "(app)/page.tsx"
Cohesion: 0.18
Nodes (19): metadata, TodayPage(), EventDialog(), SessionRow, SessionsList(), Badge(), badgeVariants, BLOCK_STATUS_LABELS (+11 more)

### Community 15 - "package.json"
Cohesion: 0.08
Nodes (33): eslintConfig, devDependencies, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, @playwright/test@^1.65.1, prisma@^6.19.3, tailwindcss@4.3.3 (+25 more)

### Community 16 - "topics-manager.tsx"
Cohesion: 0.18
Nodes (23): StorageAdmin(), StorageOverview, AdminUserRow, Pending, UsersTable(), ImportExport(), ImportResponse, useQuestionDialog() (+15 more)

### Community 17 - ""User""
Cohesion: 0.05
Nodes (71): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+63 more)

### Community 18 - "lib/study.ts"
Cohesion: 0.25
Nodes (12): addDaysKey(), BLOCK_DONE_RATIO, BlockStatus, blockStatus(), dailySeries(), plannedVsActual(), SessionLike, studyStreak() (+4 more)

### Community 19 - "tests/[id]/page.tsx"
Cohesion: 0.17
Nodes (21): metadata, TestPage(), metadata, Row(), TestsPage(), NewTestButton(), formatPercent(), scoreTone() (+13 more)

### Community 20 - "progress/page.tsx"
Cohesion: 0.12
Nodes (24): metadata, ProgressPage(), VIEWS, AutoSync(), Count(), MasterySection(), dayName(), ProgressAnswer (+16 more)

### Community 21 - "profile-menu.tsx"
Cohesion: 0.27
Nodes (7): next-themes, metadata, RootLayout(), viewport, PwaRegister(), ThemeProvider(), Toaster()

### Community 22 - "[...path]/route.ts"
Cohesion: 0.29
Nodes (6): DELETE, dynamic, GET, PATCH, POST, PUT

### Community 23 - "offline-client.ts"
Cohesion: 0.24
Nodes (13): OfflineBanner(), subscribe(), useOnline(), send(), SyncManager(), notifyQueueChanged(), QUEUE_EVENT, queueStore() (+5 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.11
Nodes (19): RFC-8414, dynamic, GET(), dynamic, GET(), GET(), GET(), GET() (+11 more)

### Community 25 - "services/files.ts"
Cohesion: 0.05
Nodes (80): FilePage(), metadata, FilesPage(), metadata, metadata, NewTaskPage(), FileList(), FileRow (+72 more)

### Community 26 - "app-frame.tsx"
Cohesion: 0.15
Nodes (16): @las-vejas/field@^0.3.0, @las-vejas/field, AppShell(), find(), HIT_ICONS, MORE, PAGES, SETTINGS (+8 more)

### Community 27 - "helpers.ts"
Cohesion: 0.19
Nodes (8): port, @playwright/test, ADMIN_EMAIL, ADMIN_PASSWORD, createToken(), expectToday(), login(), mcpCall()

### Community 28 - "tasks.ts"
Cohesion: 0.11
Nodes (31): metadata, TaskPage(), createTopic(), acceptDraft(), draftInclude, DraftRow, draftRow(), getDraft() (+23 more)

### Community 29 - "next"
Cohesion: 0.07
Nodes (38): RFC-7591, nextConfig, next, POST, POST(), dynamic, POST, Ctx (+30 more)

### Community 30 - "services/quiz.ts"
Cohesion: 0.19
Nodes (17): assertQuestionRefs(), attemptInclude, createQuiz(), createQuizQuestion(), createRetryWrongQuiz(), createWeakestQuiz(), deleteQuizQuestion(), getGenerationContext() (+9 more)

### Community 31 - "docs.ts"
Cohesion: 0.09
Nodes (29): remark-gfm@^4.0.1, remark-gfm, GET(), DataPage(), metadata, metadata, SettingsPage(), DocsHome() (+21 more)

### Community 32 - "data.ts"
Cohesion: 0.14
Nodes (21): AppLayout(), dynamic, createPaper(), deletePaper(), deleteQuestion(), deleteSubject(), deleteTopic(), getPaper() (+13 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "block-time.ts"
Cohesion: 0.21
Nodes (12): missingBlockTime(), doneClientId(), logDoneBlocks(), unlogDoneBlocks(), assertTest(), createBlock(), deleteBlock(), getBlock() (+4 more)

### Community 35 - "command.tsx"
Cohesion: 0.07
Nodes (34): LoginPage(), metadata, AuthorizePage(), dynamic, metadata, metadata, OfflinePage(), Avatar() (+26 more)

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "lib/bracket-topics.ts"
Cohesion: 0.19
Nodes (14): bracketTopics(), bracketTopicsSchema, BUNDLED, missingTopics(), topicListsFrom(), physicsTopics, SEED_SUBJECTS, SeedSubject (+6 more)

### Community 39 - "offline-queue.ts"
Cohesion: 0.22
Nodes (7): memoryStore(), QueuedWrite, QueueStore, replayQueue(), ReplayResult, retryable(), Sender

### Community 40 - "validation.ts"
Cohesion: 0.08
Nodes (27): adminUserCreateSchema, adminUserUpdateSchema, changePasswordSchema, colour, emailSchema, loginSchema, optionalPercent, paperUpdateSchema (+19 more)

### Community 41 - "constants.ts"
Cohesion: 0.09
Nodes (35): DraftItem, FormValues, Logged, MistakeTypeValue, WEAK_TOPIC_COUNT, ExportData, addDays(), computeInsights() (+27 more)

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
Cohesion: 0.19
Nodes (18): zod, BRACKET_KEY, bracketConnectSchema, bracketPageSchema, changesTo(), clientIdOf(), entryFrom(), findTopic() (+10 more)

### Community 47 - "calendar-dates.ts"
Cohesion: 0.19
Nodes (20): CalendarView(), navigate(), step(), EventChip(), rangeFor(), View, DropdownMenu(), DropdownMenuContent() (+12 more)

### Community 48 - "schemas/quiz.ts"
Cohesion: 0.18
Nodes (16): BankQuestion, answerSchema, attemptStartSchema, checkFiguresIn(), checkQuestion(), DIFFICULTIES, extractedSaveSchema, generationContextSchema (+8 more)

### Community 49 - "ApiError"
Cohesion: 0.10
Nodes (34): metadata, PlanPage(), AttemptPage(), metadata, ApiError, notFound(), assertQuestionRelations(), assertQuestionTest() (+26 more)

### Community 50 - "services/bracket.ts"
Cohesion: 0.20
Nodes (17): BracketAnswer, bracketMeSchema, PREFIX, TopicLists, keyFor(), seal(), unseal(), allAnswers() (+9 more)

### Community 52 - "gen-docs.ts"
Cohesion: 0.24
Nodes (9): @modelcontextprotocol/sdk@^1.32.2, @modelcontextprotocol/sdk, cell(), flags(), GROUPS, prompts, routes, tools (+1 more)

### Community 54 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, build:seed, db:deploy, db:migrate, db:seed, dev, docs:gen (+8 more)

### Community 55 - "Study Tracker"
Cohesion: 0.13
Nodes (14): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+6 more)

### Community 56 - "requireUser"
Cohesion: 0.17
Nodes (16): CalendarPage(), metadata, InboxPage(), metadata, TaskList, TaskRows(), metadata, SubjectsPage() (+8 more)

### Community 57 - "proxy.ts"
Cohesion: 0.27
Nodes (9): createSessionToken(), encoder, hmacKey(), verifySessionToken(), config, isPublic(), proxy(), PUBLIC_PATHS (+1 more)

### Community 58 - "Button"
Cohesion: 0.13
Nodes (40): CreateUserDialog(), SetPasswordDialog(), BlockDialog(), save(), AskClaudeButton(), PROMPTS, ClaudeContext, useClaudeConnected() (+32 more)

### Community 59 - "event-sheet.tsx"
Cohesion: 0.40
Nodes (4): Bracket, Connecting, What is copied, When

### Community 60 - "lib/timer.ts"
Cohesion: 0.12
Nodes (28): ActionResult, labels(), offline(), offlineAware(), OfflineTimerAction, online(), withState(), StartInput (+20 more)

### Community 61 - "quiz-markdown.tsx"
Cohesion: 0.20
Nodes (14): COLOURS, FigureError(), fmt(), niceStep(), PAD, padRange(), QuizDrawing(), QuizGraph() (+6 more)

### Community 62 - "AI assistants (MCP)"
Cohesion: 0.18
Nodes (10): AI assistants (MCP), claude.ai and Claude Desktop, Claude Code and other CLI clients, How OAuth works (for client developers), Naming things, Permissions (scopes), Resources, Security (+2 more)

### Community 63 - "topics/page.tsx"
Cohesion: 0.35
Nodes (10): metadata, TopicsPage(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), listPapers() (+2 more)

### Community 64 - "Quiz"
Cohesion: 0.18
Nodes (10): Drawings, Formatting, maths, graphs and drawings, Getting quizzes, Graphs, Maths, Quiz, Results and stats, Taking a quiz (+2 more)

### Community 65 - "parity.test.ts"
Cohesion: 0.20
Nodes (7): lines, Topic, ALL_OPS, uploadFile(), ALLOWLIST, root, serviceModules()

### Community 66 - "Section"
Cohesion: 0.16
Nodes (25): Amount(), GoalSummary(), TodayProgress, Axis(), BarPoint, Bars(), edge(), Grow() (+17 more)

### Community 67 - "ConfirmDialog"
Cohesion: 0.13
Nodes (16): cn, radix-ui, ConfirmDialog(), DeleteQuizButton(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent() (+8 more)

### Community 68 - "timezone.ts"
Cohesion: 0.26
Nodes (10): DEFAULT_TIME_ZONE, formatter(), formatters, isValidTimeZone(), offsetMs(), resolveTimeZone(), WEEKDAYS, weekKey() (+2 more)

### Community 69 - "app"
Cohesion: 0.29
Nodes (7): build, env_file, ports, restart, context, secrets, app

### Community 70 - "Study timer"
Cohesion: 0.20
Nodes (9): Alerts, Daily goal and streak, Modes, Offline, Sessions, Stats, Study timer, Tags (+1 more)

### Community 71 - "admin/page.tsx"
Cohesion: 0.36
Nodes (8): ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, formatKey(), dayKey(), requireSuperadmin()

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

### Community 83 - "api"
Cohesion: 0.06
Nodes (37): LoginForm(), onSubmit(), saveLimits(), saveUser(), submit(), submit(), confirmPending(), patch() (+29 more)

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
Cohesion: 0.25
Nodes (5): vitest, checkQuestionRelations(), csTopic, kinematics, physics

### Community 106 - "index.ts"
Cohesion: 0.25
Nodes (7): bracketOps, calendarOps, catalogOps, fileOps, inboxOps, quizOps, studyOps

### Community 107 - "services/timer.ts"
Cohesion: 0.23
Nodes (21): allowedEvents(), replaceDoneTime(), assertStudyBlock(), assertSubjectTopic(), isUniqueViolation(), createSession(), deleteSession(), focusedSeconds() (+13 more)

### Community 108 - "csv.ts"
Cohesion: 0.13
Nodes (16): papaparse@^5.7.1, papaparse, createdAtSchema, CSV_COLUMNS, CsvColumn, CsvRow, describe(), ImportResult (+8 more)

### Community 109 - "toggle-group.tsx"
Cohesion: 0.33
Nodes (6): class-variance-authority@^0.7.1, class-variance-authority, ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 110 - "bank/page.tsx"
Cohesion: 0.23
Nodes (11): BankPage(), metadata, metadata, QuizDetail(), StartQuizButton(), stripQuizMarkdown(), DIFFICULTY_LABELS, ORIGIN_LABELS (+3 more)

### Community 112 - "Recall"
Cohesion: 0.33
Nodes (5): Connecting, Recall, Subjects, What counts as a session, When

## Knowledge Gaps
- **8 isolated node(s):** `RFC-7009`, `RFC-7591`, `RFC-9728`, `RFC-6749`, `RFC-8414` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 687 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `topics/[id]/page.tsx`, `question-dialog.tsx`, `question-dialog.tsx`, `users-table.tsx`, `server-only`, `dependencies`, `oauth.ts`, `api.ts`, `(app)/page.tsx`, `package.json`, `topics-manager.tsx`, `tests/[id]/page.tsx`, `progress/page.tsx`, `profile-menu.tsx`, `offline-client.ts`, `services/files.ts`, `app-frame.tsx`, `tasks.ts`, `docs.ts`, `data.ts`, `command.tsx`, `calendar-dates.ts`, `ApiError`, `requireUser`, `proxy.ts`, `Button`, `topics/page.tsx`, `Section`, `ConfirmDialog`, `admin/page.tsx`, `api`, `bank/page.tsx`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **What connects `RFC-7009`, `RFC-7591`, `RFC-9728` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `topics/[id]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14583333333333334 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `services/bracket.ts` to `services/recall.ts`, `question-dialog.tsx`, `schemas/inbox.ts`, `admin-users.ts`, `schemas/calendar.ts`, `dependencies`, `api.ts`, `ops/study.ts`, `package.json`, `topics-manager.tsx`, `getBaseUrl`, `services/files.ts`, `tasks.ts`, `services/quiz.ts`, `data.ts`, `lib/bracket-topics.ts`, `validation.ts`, `quiz-figures.ts`, `schemas/quiz.ts`, `ApiError`, `services/bracket.ts`, `gen-docs.ts`, `services/timer.ts`, `csv.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `question-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1080958842152872 - nodes in this community are weakly interconnected._
- **Why does `react` connect `question-dialog.tsx` to `question-dialog.tsx`, `users-table.tsx`, `dependencies`, `(app)/page.tsx`, `package.json`, `topics-manager.tsx`, `progress/page.tsx`, `profile-menu.tsx`, `offline-client.ts`, `next`, `docs.ts`, `command.tsx`, `tooltip.tsx`, `calendar-dates.ts`, `Button`, `quiz-markdown.tsx`, `topics/page.tsx`, `Section`, `ConfirmDialog`, `dropdown-menu.tsx`, `api`, `toggle-group.tsx`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `services/recall.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11379800853485064 - nodes in this community are weakly interconnected._