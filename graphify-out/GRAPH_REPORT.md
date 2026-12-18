# Graph Report - study  (2026-12-18)

## Corpus Check
- 332 files · ~135,585 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .example 1, .toml 1)

## Summary
- 2107 nodes · 7343 edges · 100 communities (91 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `349bf3a7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- lib/timer.ts
- question-dialog.tsx
- services/files.ts
- Badge
- marking.ts
- Card
- connections-panel.tsx
- vitest
- csv.ts
- requireUser
- dependencies
- oauth.ts
- login/route.ts
- quiz-taker.tsx
- Button
- package.json
- tests/[id]/page.tsx
- "User"
- services/calendar.ts
- api.ts
- CardDescription
- profile-menu.tsx
- grades.ts
- api
- getBaseUrl
- lib/study.ts
- ApiError
- next
- Button
- db.ts
- services/quiz.ts
- react
- data.ts
- Routes
- ops/study.ts
- command.tsx
- timer-panel.tsx
- components.json
- docs.ts
- api.ts
- validation.ts
- offline/page.tsx
- Tools
- compilerOptions
- helpers.ts
- Prompt: Pivot Study Tracker into a study companion
- auth.ts
- stats.ts
- offline-timer.ts
- (app)/layout.tsx
- quiz-figures.ts
- quiz-markdown.tsx
- scripts
- Study Tracker
- tests-section.tsx
- calendar-view.tsx
- offline-timer.ts
- event-sheet.tsx
- services/timer.ts
- zod
- AI assistants (MCP)
- timezone.ts
- Quiz
- upload-client.ts
- calendar-ui.ts
- toggle-group.tsx
- admin-users.ts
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
- CLAUDE.md
- AGENTS.md
- docker-entrypoint.sh
- new-migration.sh
- .claude/CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `Button()` - 135 edges
2. `ApiError` - 120 edges
3. `next` - 104 edges
4. `api()` - 103 edges
5. `Card()` - 81 edges
6. `CardContent()` - 77 edges
7. `react` - 77 edges
8. `CardHeader()` - 75 edges
9. `CardTitle()` - 75 edges
10. `CardDescription()` - 71 edges

## Surprising Connections (you probably didn't know these)
- `10. Data model (propose, then build)` --references--> `CalendarEvent`  [INFERRED]
  prompts/pivot-study-companion.md → src/lib/calendar-ui.ts
- `ctx()` --calls--> `effectiveScopes()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/lib/scopes.ts
- `main()` --calls--> `hashPassword()`  [EXTRACTED]
  prisma/seed.ts → src/lib/password.ts
- `op()` --calls--> `defineOp()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/server/ops/types.ts
- `createPaper()` --calls--> `ApiError`  [EXTRACTED]
  src/server/data.ts → src/server/api.ts

## Import Cycles
- 2-file cycle: `src/components/today/today-extras.tsx -> src/components/today/today-inbox.tsx -> src/components/today/today-extras.tsx`

## Communities (100 total, 9 thin omitted)

### Community 0 - "lib/timer.ts"
Cohesion: 0.17
Nodes (18): TimerApi, computeTimerState(), advance(), ms(), Phase, phaseAt(), phaseDuration(), TimerConfig (+10 more)

### Community 1 - "question-dialog.tsx"
Cohesion: 0.13
Nodes (40): @hookform/resolvers, react-hook-form, Defaults, emptyValues(), QuestionDialogContext, QuestionForm(), readLastUsed(), TextField() (+32 more)

### Community 2 - "services/files.ts"
Cohesion: 0.13
Nodes (35): CACHE_DIR, cachedPdf(), exists(), forgetPdf(), pdfPageCount(), pdfText(), pruneCache(), renderPdfPage() (+27 more)

### Community 3 - "Badge"
Cohesion: 0.14
Nodes (25): metadata, InboxPage(), metadata, TaskList, TaskRows(), BankPage(), metadata, metadata (+17 more)

### Community 4 - "marking.ts"
Cohesion: 0.09
Nodes (41): refineFigures(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingItemSchema, markingSubmitSchema, TASK_KINDS (+33 more)

### Community 5 - "Card"
Cohesion: 0.17
Nodes (37): Stat(), TaskPage(), metadata, TodayPage(), metadata, TimerPage(), AuthorizePage(), dynamic (+29 more)

### Community 6 - "connections-panel.tsx"
Cohesion: 0.15
Nodes (32): DocsLayout(), CatalogContext, useCatalog(), DocsNav(), hrefFor(), FileViewer(), ViewerFile, UploadButton() (+24 more)

### Community 7 - "vitest"
Cohesion: 0.18
Nodes (13): vitest, addDays(), computeInsights(), computeStreak(), daysBetween(), InsightQuestion, Insights, TopicChange (+5 more)

### Community 8 - "csv.ts"
Cohesion: 0.08
Nodes (28): POST, DraftItem, FormValues, MISTAKE_TYPES, MistakeTypeValue, createdAtSchema, CSV_COLUMNS, CsvColumn (+20 more)

### Community 9 - "requireUser"
Cohesion: 0.12
Nodes (27): CalendarPage(), metadata, metadata, PlanPage(), DataPage(), metadata, FilePage(), metadata (+19 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (33): dependencies, aws4fetch@^1.0.20, class-variance-authority@^0.7.1, cmdk@^1.1.1, cn@^0.5.2, fflate@^0.8.3, heic2any@^0.0.4, @hookform/resolvers@^7.0.9 (+25 more)

### Community 11 - "oauth.ts"
Cohesion: 0.15
Nodes (23): RFC-6749, RFC-7009, RFC-7591, POST, POST(), POST(), POST(), POST() (+15 more)

### Community 12 - "login/route.ts"
Cohesion: 0.18
Nodes (18): POST, POST(), POST, DUMMY_HASH, hashPassword(), scrypt, verifyPassword(), changePasswordSchema (+10 more)

### Community 13 - "quiz-taker.tsx"
Cohesion: 0.13
Nodes (24): save(), start(), onSubmit(), PracticeButtons(), make(), Attempt, AttemptQuestion, OptionList() (+16 more)

### Community 14 - "Button"
Cohesion: 0.16
Nodes (33): AdminUserRow, CreateUserDialog(), Pending, SetPasswordDialog(), BlockDialog(), AskClaudeButton(), PROMPTS, ClaudeContext (+25 more)

### Community 15 - "package.json"
Cohesion: 0.08
Nodes (33): eslintConfig, devDependencies, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, @playwright/test@^1.65.1, prisma@^6.19.3, tailwindcss@4.3.3 (+25 more)

### Community 16 - "tests/[id]/page.tsx"
Cohesion: 0.19
Nodes (25): ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, metadata, TestPage(), ActivityChart() (+17 more)

### Community 17 - ""User""
Cohesion: 0.06
Nodes (69): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+61 more)

### Community 18 - "services/calendar.ts"
Cohesion: 0.10
Nodes (34): RFC-5545, availabilitySchema, BLOCK_STATUSES, blockCreateSchema, blockDeleteSchema, blockFields, blockUpdateSchema, boundary (+26 more)

### Community 19 - "api.ts"
Cohesion: 0.13
Nodes (21): DELETE, dynamic, GET, PATCH, POST, PUT, fieldErrors(), Handler (+13 more)

### Community 20 - "CardDescription"
Cohesion: 0.13
Nodes (32): NotFound(), metadata, ProgressPage(), VIEWS, metadata, QuestionsPage(), metadata, Row() (+24 more)

### Community 21 - "profile-menu.tsx"
Cohesion: 0.08
Nodes (38): next-themes@^0.4.6, next-themes, metadata, RootLayout(), viewport, zalando, UsersTable(), confirmPending() (+30 more)

### Community 22 - "grades.ts"
Cohesion: 0.27
Nodes (9): GradeBoundary, gradeFor(), parseBoundaries(), TEST_KIND_LABELS, TEST_KINDS, TestKindValue, TestLike, testTotals() (+1 more)

### Community 23 - "api"
Cohesion: 0.06
Nodes (40): LoginForm(), onSubmit(), LoginPage(), metadata, saveLimits(), saveUser(), submit(), submit() (+32 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.11
Nodes (19): RFC-8414, dynamic, GET(), dynamic, GET(), GET(), GET(), GET() (+11 more)

### Community 25 - "lib/study.ts"
Cohesion: 0.25
Nodes (15): addDaysKey(), BLOCK_DONE_RATIO, blockStatus(), dailySeries(), goalProgress(), plannedVsActual(), SessionLike, studyStreak() (+7 more)

### Community 26 - "ApiError"
Cohesion: 0.12
Nodes (30): ApiError, acceptPlan(), assertTest(), blockView(), createBlock(), getBlock(), getPlan(), getPlannedVsActual() (+22 more)

### Community 27 - "next"
Cohesion: 0.10
Nodes (28): nextConfig, next, FilesPage(), metadata, metadata, NewTaskPage(), metadata, SettingsPage() (+20 more)

### Community 28 - "Button"
Cohesion: 0.26
Nodes (12): ConfirmDialog(), DeleteQuizButton(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter() (+4 more)

### Community 29 - "db.ts"
Cohesion: 0.10
Nodes (25): server-only, dynamic, Ctx, DELETE, GET, PATCH, Ctx, DELETE (+17 more)

### Community 30 - "services/quiz.ts"
Cohesion: 0.08
Nodes (46): BankQuestion, attemptTotals(), buildAttemptOrder(), displayedToOriginal(), markMcq(), OrderEntry, seededRandom(), shuffle() (+38 more)

### Community 31 - "react"
Cohesion: 0.10
Nodes (22): cn, lucide-react, radix-ui, react, sonner, DAYS, WEEKDAY, Window (+14 more)

### Community 32 - "data.ts"
Cohesion: 0.08
Nodes (38): metadata, TopicsPage(), SettingsTabs(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger() (+30 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "ops/study.ts"
Cohesion: 0.08
Nodes (37): saveAnswer(), clientId, dateTime(), id(), optionalDateTime(), optionalText(), qBool, qInt() (+29 more)

### Community 35 - "command.tsx"
Cohesion: 0.21
Nodes (15): TimeZonePicker(), TopicCombobox(), Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList() (+7 more)

### Community 36 - "timer-panel.tsx"
Cohesion: 0.22
Nodes (16): ClockDigits(), MiniPlayer(), BlockOption, readLast(), Ring(), Settings, TimerPanel(), onStart() (+8 more)

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "docs.ts"
Cohesion: 0.11
Nodes (21): cell(), flags(), GROUPS, prompts, routes, tools, GET(), DocsHome() (+13 more)

### Community 39 - "api.ts"
Cohesion: 0.09
Nodes (36): @modelcontextprotocol/sdk, DELETE, dynamic, GET, handle(), POST, RFC-9728, DEFAULT_SCOPES (+28 more)

### Community 40 - "validation.ts"
Cohesion: 0.08
Nodes (31): adminUserCreateSchema, adminUserUpdateSchema, colour, emailSchema, optionalPercent, paperUpdateSchema, passwordSchema, profileSchema (+23 more)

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

### Community 46 - "auth.ts"
Cohesion: 0.22
Nodes (11): SESSION_COOKIE, createSessionToken(), encoder, getSessionSecret(), hmacKey(), verifySessionToken(), config, isPublic() (+3 more)

### Community 47 - "stats.ts"
Cohesion: 0.13
Nodes (19): WEAK_TOPIC_COUNT, Aggregate, computeStats(), groupBy(), mostCommonMistake(), StatQuestion, Stats, StatSubject (+11 more)

### Community 48 - "offline-timer.ts"
Cohesion: 0.14
Nodes (20): OfflineBanner(), subscribe(), useOnline(), send(), SyncManager(), notifyQueueChanged(), QUEUE_EVENT, queueStore() (+12 more)

### Community 49 - "(app)/layout.tsx"
Cohesion: 0.21
Nodes (13): AppLayout(), dynamic, CatalogProvider(), ClaudeStatusProvider(), UserProvider(), SettingsInput, loadCatalog(), DEFAULT_SETTINGS (+5 more)

### Community 50 - "quiz-figures.ts"
Cohesion: 0.13
Nodes (23): axis, checkFigures(), CompiledExpression, compileExpression(), expr(), power(), primary(), term() (+15 more)

### Community 52 - "quiz-markdown.tsx"
Cohesion: 0.12
Nodes (22): katex@^0.19.1, react-markdown@^10.1.0, remark-gfm@^4.0.1, remark-math@^6.0.0, katex, react-markdown, remark-gfm, remark-math (+14 more)

### Community 54 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:seed, db:deploy, db:migrate, db:seed, dev, docs:gen (+7 more)

### Community 55 - "Study Tracker"
Cohesion: 0.13
Nodes (15): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+7 more)

### Community 56 - "tests-section.tsx"
Cohesion: 0.19
Nodes (10): recharts@^3.11.2, recharts, ChartPoint, TooltipBox(), TrendChart(), TrendPoint, weekLabel(), fmt() (+2 more)

### Community 57 - "calendar-view.tsx"
Cohesion: 0.27
Nodes (16): CalendarView(), navigate(), step(), EventChip(), rangeFor(), View, ToggleGroup(), addMonthsKey() (+8 more)

### Community 58 - "offline-timer.ts"
Cohesion: 0.20
Nodes (13): QuestionDialogApi, ActionResult, labels(), offline(), offlineAware(), OfflineContext, OfflineTimerAction, online() (+5 more)

### Community 59 - "event-sheet.tsx"
Cohesion: 0.19
Nodes (17): AppShell(), isActive(), MAIN_NAV, MOBILE_TABS, MORE_NAV, NavItem, NavLink(), ShellFeatures (+9 more)

### Community 60 - "services/timer.ts"
Cohesion: 0.44
Nodes (11): allowedEvents(), timerConfigFrom(), conflict(), eventTime(), getTimer(), loadRow(), startTimer(), stopTimer() (+3 more)

### Community 61 - "zod"
Cohesion: 0.29
Nodes (9): zod, storageLimitsSchema, userQuotaSchema, adminSetStorageLimits(), adminSetUserQuota(), adminStorageOverview(), getStorageLimits(), setting() (+1 more)

### Community 62 - "AI assistants (MCP)"
Cohesion: 0.17
Nodes (10): AI assistants (MCP), claude.ai and Claude Desktop, Claude Code and other CLI clients, How OAuth works (for client developers), Naming things, Permissions (scopes), Resources, Security (+2 more)

### Community 63 - "timezone.ts"
Cohesion: 0.36
Nodes (9): isValidTimeZone(), offsetMs(), resolveTimeZone(), startOfWeek(), WEEKDAYS, ZonedParts, zonedParts(), zonedTimeToUtc() (+1 more)

### Community 64 - "Quiz"
Cohesion: 0.18
Nodes (10): Drawings, Formatting, maths, graphs and drawings, Getting quizzes, Graphs, Maths, Quiz, Results and stats, Taking a quiz (+2 more)

### Community 65 - "upload-client.ts"
Cohesion: 0.33
Nodes (7): isHeic(), prepareFile(), put(), toJpeg(), UploadedFile, uploadFile(), UploadMeta

### Community 66 - "calendar-ui.ts"
Cohesion: 0.33
Nodes (6): 10. Data model (propose, then build), Plan, BLOCK_STATUS_CLASSES, BlockItem, CalendarEvent, BlockStatus

### Community 67 - "toggle-group.tsx"
Cohesion: 0.48
Nodes (5): class-variance-authority, ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 68 - "admin-users.ts"
Cohesion: 0.14
Nodes (15): @prisma/client@^6.19.3, db, main(), nameFromEmail(), @prisma/client, physicsTopics, SEED_SUBJECTS, SeedSubject (+7 more)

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
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 639 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `question-dialog.tsx`, `Badge`, `Card`, `connections-panel.tsx`, `csv.ts`, `requireUser`, `dependencies`, `login/route.ts`, `quiz-taker.tsx`, `Button`, `package.json`, `tests/[id]/page.tsx`, `api.ts`, `CardDescription`, `profile-menu.tsx`, `api`, `Button`, `db.ts`, `react`, `data.ts`, `timer-panel.tsx`, `docs.ts`, `offline/page.tsx`, `auth.ts`, `offline-timer.ts`, `(app)/layout.tsx`, `calendar-view.tsx`, `event-sheet.tsx`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **What connects `RFC-6749`, `RFC-7009`, `RFC-7591` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `question-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12979591836734694 - nodes in this community are weakly interconnected._
- **Why does `ApiError` connect `ApiError` to `data.ts`, `services/files.ts`, `Badge`, `marking.ts`, `admin-users.ts`, `api.ts`, `csv.ts`, `requireUser`, `validation.ts`, `oauth.ts`, `login/route.ts`, `tests/[id]/page.tsx`, `services/calendar.ts`, `api.ts`, `zod`, `services/timer.ts`, `db.ts`, `services/quiz.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `services/files.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12560975609756098 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `data.ts`, `question-dialog.tsx`, `ops/study.ts`, `services/files.ts`, `marking.ts`, `api.ts`, `csv.ts`, `validation.ts`, `dependencies`, `package.json`, `quiz-figures.ts`, `services/calendar.ts`, `api.ts`, `getBaseUrl`, `ApiError`, `services/timer.ts`, `db.ts`, `services/quiz.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `Badge` be split into smaller, more focused modules?**
  _Cohesion score 0.1350806451612903 - nodes in this community are weakly interconnected._