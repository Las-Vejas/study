# Graph Report - study-bracket  (2026-12-28)

## Corpus Check
- 340 files · ~142,819 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .example 1, .toml 1)

## Summary
- 2165 nodes · 7292 edges · 100 communities (91 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `036718f2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- progress/page.tsx
- lucide-react
- services/files.ts
- calendar-view.tsx
- marking.ts
- (app)/page.tsx
- timer-screen.tsx
- sessions-list.tsx
- validation.ts
- next
- dependencies
- oauth.ts
- zod
- timer-provider.tsx
- users-table.tsx
- package.json
- topics-manager.tsx
- "User"
- services/calendar.ts
- api.ts
- insights-section.tsx
- app/layout.tsx
- CalendarView
- api
- getBaseUrl
- lib/study.ts
- refs.ts
- files/page.tsx
- vitest
- admin-users.ts
- services/quiz.ts
- Button
- data.ts
- Routes
- schemas/calendar.ts
- command.tsx
- lib/timer.ts
- components.json
- grades.ts
- authorize/page.tsx
- login/route.ts
- Field
- Tools
- compilerOptions
- docs.ts
- Prompt: Pivot Study Tracker into a study companion
- services/bracket.ts
- stats.ts
- idb-queue.ts
- settings/page.tsx
- quiz-figures.ts
- quiz-markdown.tsx
- scripts
- README.md
- tests/page.tsx
- gen-docs.ts
- timezone.ts
- Bracket
- ApiError
- AI assistants (MCP)
- lib/quiz.ts
- Quiz
- toggle-group.tsx
- subject-presets.ts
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
9. `server-only` - 51 edges
10. `db` - 51 edges

## Surprising Connections (you probably didn't know these)
- `10. Data model (propose, then build)` --references--> `CalendarEvent`  [INFERRED]
  prompts/pivot-study-companion.md → src/lib/calendar-ui.ts
- `op()` --calls--> `defineOp()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/server/ops/types.ts
- `createPaper()` --calls--> `ApiError`  [EXTRACTED]
  src/server/data.ts → src/server/api.ts
- `getGenerationContext()` --calls--> `loadStats()`  [EXTRACTED]
  src/server/services/quiz.ts → src/server/data.ts
- `adminSetUserQuota()` --calls--> `ApiError`  [EXTRACTED]
  src/server/services/admin-storage.ts → src/server/api.ts

## Import Cycles
- None detected.

## Communities (100 total, 9 thin omitted)

### Community 0 - "progress/page.tsx"
Cohesion: 0.17
Nodes (17): metadata, ProgressPage(), VIEWS, metadata, QuestionsPage(), BracketAutoSync(), FilterLink, FilterLinks() (+9 more)

### Community 1 - "lucide-react"
Cohesion: 0.11
Nodes (41): lucide-react, sonner, AdminExtras(), Stat(), Draft, DraftReview(), QuizMarkdown(), Attempt (+33 more)

### Community 2 - "services/files.ts"
Cohesion: 0.08
Nodes (52): storageLimitsSchema, userQuotaSchema, ALLOWED_MIME_TYPES, fileListSchema, filePagesSchema, fileUpdateSchema, MAX_PAGES_PER_CALL, uploadCreateSchema (+44 more)

### Community 3 - "calendar-view.tsx"
Cohesion: 0.22
Nodes (14): EventChip(), View, EventDialog(), Plan, PlanReview(), ClientUser, UserContext, useUser() (+6 more)

### Community 4 - "marking.ts"
Cohesion: 0.09
Nodes (41): refineFigures(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingItemSchema, markingSubmitSchema, TASK_KINDS (+33 more)

### Community 5 - "(app)/page.tsx"
Cohesion: 0.25
Nodes (15): metadata, TodayPage(), Amount(), GoalSummary(), TodayProgress, PlannedVsActual(), dayLabel(), StudyTimeSection() (+7 more)

### Community 6 - "timer-screen.tsx"
Cohesion: 0.13
Nodes (39): BankPage(), metadata, CatalogContext, useCatalog(), DocsNav(), hrefFor(), FileViewer(), ViewerFile (+31 more)

### Community 7 - "sessions-list.tsx"
Cohesion: 0.15
Nodes (8): SubjectsManager(), SessionRow, SessionsList(), DropdownMenu(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuSeparator(), DropdownMenuTrigger()

### Community 8 - "validation.ts"
Cohesion: 0.05
Nodes (43): DataPage(), metadata, createdAtSchema, CSV_COLUMNS, CsvColumn, CsvRow, describe(), ImportResult (+35 more)

### Community 9 - "next"
Cohesion: 0.08
Nodes (34): nextConfig, next, CalendarPage(), metadata, metadata, PlanPage(), FilePage(), metadata (+26 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (33): dependencies, aws4fetch@^1.0.20, cmdk@^1.1.1, cn@^0.5.2, fflate@^0.8.3, heic2any@^0.0.4, @hookform/resolvers@^7.0.9, lucide-react@^1.83.0 (+25 more)

### Community 11 - "oauth.ts"
Cohesion: 0.14
Nodes (23): RFC-6749, RFC-7009, RFC-7591, GET, POST, POST(), POST(), POST() (+15 more)

### Community 12 - "zod"
Cohesion: 0.06
Nodes (54): @modelcontextprotocol/sdk, zod, DELETE, dynamic, GET, handle(), POST, RFC-9728 (+46 more)

### Community 13 - "timer-provider.tsx"
Cohesion: 0.11
Nodes (35): save(), start(), onSubmit(), save(), ActionResult, labels(), offline(), offlineAware() (+27 more)

### Community 14 - "users-table.tsx"
Cohesion: 0.18
Nodes (26): AdminUserRow, CreateUserDialog(), Pending, SetPasswordDialog(), Avatar(), initials(), BlockDialog(), AskClaudeButton() (+18 more)

### Community 15 - "package.json"
Cohesion: 0.09
Nodes (31): eslintConfig, devDependencies, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, prisma@^6.19.3, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3 (+23 more)

### Community 16 - "topics-manager.tsx"
Cohesion: 0.11
Nodes (42): ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, metadata, TestPage(), StorageAdmin() (+34 more)

### Community 17 - ""User""
Cohesion: 0.05
Nodes (70): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+62 more)

### Community 18 - "services/calendar.ts"
Cohesion: 0.13
Nodes (26): RFC-5545, acceptPlan(), assertTest(), blockInclude, BlockRow, blockView(), BlockView, calendarFeed() (+18 more)

### Community 19 - "api.ts"
Cohesion: 0.09
Nodes (30): server-only, dynamic, POST, Ctx, GET, PATCH, Ctx, DELETE (+22 more)

### Community 20 - "insights-section.tsx"
Cohesion: 0.22
Nodes (14): Axis(), BarPoint, Bars(), edge(), Grow(), Line(), MeterRows(), Vars (+6 more)

### Community 21 - "app/layout.tsx"
Cohesion: 0.24
Nodes (8): next-themes@^0.4.6, next-themes, metadata, RootLayout(), viewport, PwaRegister(), ThemeProvider(), Toaster()

### Community 22 - "CalendarView"
Cohesion: 0.38
Nodes (13): CalendarView(), navigate(), step(), rangeFor(), addMonthsKey(), formatKey(), keyToUtc(), monthGridKeys() (+5 more)

### Community 23 - "api"
Cohesion: 0.07
Nodes (27): saveLimits(), saveUser(), submit(), submit(), confirmPending(), patch(), decide(), changeRole() (+19 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.12
Nodes (16): RFC-8414, dynamic, GET(), dynamic, GET(), GET(), GET(), RFC-9728 (+8 more)

### Community 25 - "lib/study.ts"
Cohesion: 0.17
Nodes (24): metadata, TimerPage(), BlockOption, BLOCK_DONE_RATIO, blockStatus(), dailySeries(), goalProgress(), plannedVsActual() (+16 more)

### Community 26 - "refs.ts"
Cohesion: 0.43
Nodes (7): Plain, resolvePaper(), resolveRefs(), resolveSubject(), resolveTask(), resolveTopic(), topicById()

### Community 27 - "files/page.tsx"
Cohesion: 0.14
Nodes (22): FilesPage(), metadata, metadata, NewTaskPage(), FileList(), FileRow, Meter(), FileOption (+14 more)

### Community 28 - "vitest"
Cohesion: 0.25
Nodes (5): vitest@^4.1.12, vitest, csTopic, kinematics, physics

### Community 29 - "admin-users.ts"
Cohesion: 0.15
Nodes (23): db, main(), nameFromEmail(), DELETE, POST, DELETE, DUMMY_HASH, hashPassword() (+15 more)

### Community 30 - "services/quiz.ts"
Cohesion: 0.07
Nodes (46): AttemptPage(), metadata, metadata, QuizDetail(), DeleteQuizButton(), BankQuestion, stripQuizMarkdown(), answerSchema (+38 more)

### Community 31 - "Button"
Cohesion: 0.07
Nodes (32): cn, radix-ui, react, metadata, QuizPage(), DocsLayout(), LoginForm(), onSubmit() (+24 more)

### Community 32 - "data.ts"
Cohesion: 0.11
Nodes (32): metadata, TopicsPage(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), checkQuestionRelations() (+24 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "schemas/calendar.ts"
Cohesion: 0.09
Nodes (41): availabilitySchema, BLOCK_STATUSES, blockCreateSchema, blockDeleteSchema, blockFields, blockUpdateSchema, boundary, planContextSchema (+33 more)

### Community 35 - "command.tsx"
Cohesion: 0.21
Nodes (15): TimeZonePicker(), TopicCombobox(), Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList() (+7 more)

### Community 36 - "lib/timer.ts"
Cohesion: 0.07
Nodes (40): @las-vejas/field@^0.3.0, @las-vejas/field, AppLayout(), dynamic, AppShell(), find(), HIT_ICONS, MORE (+32 more)

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "grades.ts"
Cohesion: 0.27
Nodes (9): GradeBoundary, gradeFor(), parseBoundaries(), TEST_KIND_LABELS, TEST_KINDS, TestKindValue, TestLike, testTotals() (+1 more)

### Community 39 - "authorize/page.tsx"
Cohesion: 0.23
Nodes (9): LoginPage(), metadata, AuthorizePage(), dynamic, metadata, metadata, OfflinePage(), FrontScreen() (+1 more)

### Community 40 - "login/route.ts"
Cohesion: 0.25
Nodes (12): POST, POST(), SESSION_MAX_AGE_SECONDS, loginSchema, cookieOptions(), createSession(), getCurrentUser, requestInfo() (+4 more)

### Community 41 - "Field"
Cohesion: 0.32
Nodes (3): clamp(), Field, Strips()

### Community 42 - "Tools"
Cohesion: 0.11
Nodes (19): Calendar, Claude inbox, Data, Docs, Files, Marking, Papers, Question log (+11 more)

### Community 43 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 44 - "docs.ts"
Cohesion: 0.07
Nodes (30): remark-gfm@^4.0.1, @playwright/test@^1.65.1, port, @playwright/test, remark-gfm, GET(), DocsHome(), metadata (+22 more)

### Community 45 - "Prompt: Pivot Study Tracker into a study companion"
Cohesion: 0.12
Nodes (16): 10. Data model (propose, then build), 11. Docs, superadmin, deployment, 12. Tests and quality checks, 1. Study timer, 2. Calendar and planning, 3. Tests and results, 4. Files (S3-compatible storage), 5. AI marking and extraction through MCP ("Claude inbox") (+8 more)

### Community 46 - "services/bracket.ts"
Cohesion: 0.09
Nodes (41): BRACKET_KEY, BracketAnswer, bracketConnectSchema, bracketMeSchema, bracketPageSchema, changesTo(), clientIdOf(), entryFrom() (+33 more)

### Community 47 - "stats.ts"
Cohesion: 0.08
Nodes (36): DraftItem, FormValues, Logged, MistakeTypeValue, WEAK_TOPIC_COUNT, WEAK_TOPIC_MIN_QUESTIONS, ExportData, addDays() (+28 more)

### Community 48 - "idb-queue.ts"
Cohesion: 0.16
Nodes (13): send(), SyncManager(), notifyQueueChanged(), QUEUE_EVENT, run(), SYNC_EVENT, memoryStore(), QueuedWrite (+5 more)

### Community 49 - "settings/page.tsx"
Cohesion: 0.17
Nodes (14): metadata, SettingsPage(), AppearancePanel(), MODES, ConnectionItem, SettingsScreen(), SettingsSection, Thumb() (+6 more)

### Community 50 - "quiz-figures.ts"
Cohesion: 0.13
Nodes (23): axis, checkFigures(), CompiledExpression, compileExpression(), expr(), power(), primary(), term() (+15 more)

### Community 52 - "quiz-markdown.tsx"
Cohesion: 0.13
Nodes (20): katex@^0.19.1, rehype-katex@^7.0.1, remark-math@^6.0.0, katex, rehype-katex, remark-math, COLOURS, FigureError() (+12 more)

### Community 54 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:seed, db:deploy, db:migrate, db:seed, dev, docs:gen (+7 more)

### Community 55 - "README.md"
Cohesion: 0.13
Nodes (14): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+6 more)

### Community 56 - "tests/page.tsx"
Cohesion: 0.17
Nodes (22): NotFound(), metadata, Row(), TestsPage(), metadata, TopicDetailPage(), EmptyState(), MasterySection() (+14 more)

### Community 57 - "gen-docs.ts"
Cohesion: 0.29
Nodes (8): cell(), flags(), GROUPS, prompts, routes, tools, PROMPTS, ALL_OPS

### Community 58 - "timezone.ts"
Cohesion: 0.33
Nodes (6): pad(), toDateInput(), isValidTimeZone(), resolveTimeZone(), WEEKDAYS, ZonedParts

### Community 59 - "Bracket"
Cohesion: 0.40
Nodes (4): Bracket, Connecting, What is copied, When

### Community 60 - "ApiError"
Cohesion: 0.15
Nodes (33): @prisma/client, allowedEvents(), ApiError, assertStudyBlock(), assertSubjectTopic(), isUniqueViolation(), createSession(), deleteSession() (+25 more)

### Community 62 - "AI assistants (MCP)"
Cohesion: 0.18
Nodes (10): AI assistants (MCP), claude.ai and Claude Desktop, Claude Code and other CLI clients, How OAuth works (for client developers), Naming things, Permissions (scopes), Resources, Security (+2 more)

### Community 63 - "lib/quiz.ts"
Cohesion: 0.40
Nodes (8): attemptTotals(), buildAttemptOrder(), displayedToOriginal(), markMcq(), OrderEntry, seededRandom(), shuffle(), answerQuestion()

### Community 64 - "Quiz"
Cohesion: 0.18
Nodes (10): Drawings, Formatting, maths, graphs and drawings, Getting quizzes, Graphs, Maths, Quiz, Results and stats, Taking a quiz (+2 more)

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

### Community 71 - "question-dialog.tsx"
Cohesion: 0.13
Nodes (38): @hookform/resolvers, react-hook-form, Defaults, emptyValues(), QuestionDialogApi, QuestionDialogContext, QuestionForm(), readLastUsed() (+30 more)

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
- **8 isolated node(s):** `RFC-6749`, `RFC-7009`, `RFC-7591`, `RFC-5545`, `RFC-8414` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 663 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `progress/page.tsx`, `lucide-react`, `calendar-view.tsx`, `(app)/page.tsx`, `timer-screen.tsx`, `sessions-list.tsx`, `validation.ts`, `dependencies`, `oauth.ts`, `zod`, `timer-provider.tsx`, `users-table.tsx`, `package.json`, `topics-manager.tsx`, `api.ts`, `insights-section.tsx`, `app/layout.tsx`, `lib/study.ts`, `files/page.tsx`, `admin-users.ts`, `services/quiz.ts`, `Button`, `data.ts`, `lib/timer.ts`, `authorize/page.tsx`, `login/route.ts`, `docs.ts`, `services/bracket.ts`, `idb-queue.ts`, `settings/page.tsx`, `tests/page.tsx`, `question-dialog.tsx`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **What connects `RFC-6749`, `RFC-7009`, `RFC-7591` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `lucide-react` be split into smaller, more focused modules?**
  _Cohesion score 0.11468926553672316 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `lucide-react`, `calendar-view.tsx`, `timer-screen.tsx`, `sessions-list.tsx`, `next`, `dependencies`, `timer-provider.tsx`, `users-table.tsx`, `package.json`, `topics-manager.tsx`, `insights-section.tsx`, `app/layout.tsx`, `data.ts`, `command.tsx`, `authorize/page.tsx`, `Field`, `idb-queue.ts`, `settings/page.tsx`, `quiz-markdown.tsx`, `toggle-group.tsx`, `question-dialog.tsx`, `tooltip.tsx`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `services/files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08032786885245902 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `data.ts`, `services/files.ts`, `schemas/calendar.ts`, `marking.ts`, `question-dialog.tsx`, `validation.ts`, `dependencies`, `services/bracket.ts`, `package.json`, `topics-manager.tsx`, `quiz-figures.ts`, `api.ts`, `services/calendar.ts`, `getBaseUrl`, `ApiError`, `admin-users.ts`, `services/quiz.ts`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `marking.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09158186864014801 - nodes in this community are weakly interconnected._