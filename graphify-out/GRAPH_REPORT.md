# Graph Report - study  (2026-12-28)

## Corpus Check
- 345 files · ~144,969 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .example 1, .toml 1)

## Summary
- 2187 nodes · 7368 edges · 101 communities (91 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `adfa67a1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- progress/page.tsx
- question-dialog.tsx
- pdf.ts
- button.tsx
- marking.ts
- api.ts
- react
- vitest
- csv.ts
- requireUser
- dependencies
- oauth.ts
- api.ts
- ops/study.ts
- Button
- package.json
- tests/[id]/page.tsx
- "User"
- timezone.ts
- admin-storage.ts
- charts.tsx
- profile-menu.tsx
- auth.ts
- services/files.ts
- getBaseUrl
- storage.ts
- confirmUpload
- next
- services/quiz.ts
- db.ts
- ApiError
- gen-docs.ts
- data.ts
- Routes
- services/calendar.ts
- command.tsx
- toggle-group.tsx
- components.json
- grades.ts
- next
- validation.ts
- insights.ts
- Tools
- compilerOptions
- quiz-markdown.tsx
- Prompt: Pivot Study Tracker into a study companion
- auth.ts
- stats.ts
- offline-timer.ts
- Field
- findQuestionPage
- refs.ts
- scripts
- Study Tracker
- (app)/page.tsx
- helpers.ts
- app-shell.tsx
- event-sheet.tsx
- services/timer.ts
- AI assistants (MCP)
- topics/page.tsx
- Quiz
- upload-client.ts
- avatar.tsx
- vitest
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
1. `Button()` - 134 edges
2. `ApiError` - 124 edges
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
- `ctx()` --calls--> `effectiveScopes()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/lib/scopes.ts
- `op()` --calls--> `defineOp()`  [EXTRACTED]
  tests/unit/scopes.test.ts → src/server/ops/types.ts
- `createPaper()` --calls--> `ApiError`  [EXTRACTED]
  src/server/data.ts → src/server/api.ts
- `getGenerationContext()` --calls--> `loadStats()`  [EXTRACTED]
  src/server/services/quiz.ts → src/server/data.ts

## Import Cycles
- None detected.

## Communities (101 total, 10 thin omitted)

### Community 0 - "progress/page.tsx"
Cohesion: 0.17
Nodes (25): NotFound(), metadata, ProgressPage(), VIEWS, metadata, TopicDetailPage(), EmptyState(), MeterRows() (+17 more)

### Community 1 - "question-dialog.tsx"
Cohesion: 0.10
Nodes (44): sonner, metadata, SettingsPage(), AdminExtras(), Stat(), AppearancePanel(), MODES, Attempt (+36 more)

### Community 2 - "pdf.ts"
Cohesion: 0.26
Nodes (11): CACHE_DIR, cachedPdf(), exists(), forgetPdf(), pdfPageCount(), pdfText(), pruneCache(), renderPdfPage() (+3 more)

### Community 3 - "button.tsx"
Cohesion: 0.20
Nodes (9): LoginForm(), onSubmit(), LoginPage(), metadata, metadata, OfflinePage(), FrontScreen(), DeleteQuizButton() (+1 more)

### Community 4 - "marking.ts"
Cohesion: 0.09
Nodes (41): refineFigures(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingItemSchema, markingSubmitSchema, TASK_KINDS (+33 more)

### Community 5 - "api.ts"
Cohesion: 0.11
Nodes (17): server-only, dynamic, Ctx, GET, PATCH, Ctx, DELETE, POST (+9 more)

### Community 6 - "react"
Cohesion: 0.09
Nodes (46): cn, radix-ui, react, DocsLayout(), CatalogContext, useCatalog(), DocsNav(), hrefFor() (+38 more)

### Community 7 - "vitest"
Cohesion: 0.10
Nodes (27): CalendarPage(), metadata, CalendarView(), navigate(), step(), EventChip(), rangeFor(), View (+19 more)

### Community 8 - "csv.ts"
Cohesion: 0.10
Nodes (23): papaparse@^5.7.1, papaparse, POST, createdAtSchema, CSV_COLUMNS, CsvColumn, CsvRow, describe() (+15 more)

### Community 9 - "requireUser"
Cohesion: 0.08
Nodes (39): nextConfig, next, metadata, PlanPage(), FilePage(), metadata, metadata, TaskPage() (+31 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (33): dependencies, aws4fetch@^1.0.20, cmdk@^1.1.1, cn@^0.5.2, fflate@^0.8.3, @hookform/resolvers@^7.0.9, katex@^0.19.1, lucide-react@^1.83.0 (+25 more)

### Community 11 - "oauth.ts"
Cohesion: 0.11
Nodes (31): RFC-6749, RFC-7009, RFC-7591, GET, POST, POST(), AuthorizePage(), dynamic (+23 more)

### Community 12 - "api.ts"
Cohesion: 0.11
Nodes (30): @modelcontextprotocol/sdk, zod, DELETE, dynamic, GET, handle(), POST, RFC-9728 (+22 more)

### Community 13 - "ops/study.ts"
Cohesion: 0.14
Nodes (25): clientId, dateTime(), id(), optionalDateTime(), optionalText(), qInt(), subjectRef, topicRef (+17 more)

### Community 14 - "Button"
Cohesion: 0.12
Nodes (49): lucide-react, AdminUserRow, CreateUserDialog(), Pending, SetPasswordDialog(), BlockDialog(), save(), Plan (+41 more)

### Community 15 - "package.json"
Cohesion: 0.07
Nodes (34): eslintConfig, devDependencies, esbuild@^0.28.2, eslint@^9, eslint-config-next@16.4.6, @playwright/test@^1.65.1, prisma@^6.19.3, tailwindcss@4.3.3 (+26 more)

### Community 16 - "tests/[id]/page.tsx"
Cohesion: 0.09
Nodes (47): ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, DataPage(), metadata, metadata (+39 more)

### Community 17 - ""User""
Cohesion: 0.05
Nodes (70): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+62 more)

### Community 18 - "timezone.ts"
Cohesion: 0.10
Nodes (38): metadata, TimerPage(), BlockOption, formatKey(), keyToUtc(), parts(), weekdayOfKey(), pad() (+30 more)

### Community 19 - "admin-storage.ts"
Cohesion: 0.31
Nodes (8): storageLimitsSchema, userQuotaSchema, adminSetStorageLimits(), adminSetUserQuota(), adminStorageOverview(), getStorageLimits(), setting(), storageHealth()

### Community 20 - "charts.tsx"
Cohesion: 0.13
Nodes (25): Amount(), GoalSummary(), TodayProgress, Axis(), BarPoint, Bars(), edge(), Grow() (+17 more)

### Community 21 - "profile-menu.tsx"
Cohesion: 0.24
Nodes (8): next-themes@^0.4.6, next-themes, metadata, RootLayout(), viewport, PwaRegister(), ThemeProvider(), Toaster()

### Community 22 - "auth.ts"
Cohesion: 0.16
Nodes (20): POST, POST(), COMMAND_WORDS, QUESTION_SOURCE_LABELS, QuestionSourceValue, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, SCOPES (+12 more)

### Community 23 - "services/files.ts"
Cohesion: 0.25
Nodes (11): ALLOWED_MIME_TYPES, fileListSchema, filePagesSchema, fileUpdateSchema, MAX_PAGES_PER_CALL, uploadCreateSchema, empty, McpContent (+3 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.07
Nodes (32): RFC-8414, dynamic, GET(), dynamic, GET(), DELETE, dynamic, GET (+24 more)

### Community 25 - "storage.ts"
Cohesion: 0.36
Nodes (11): cleanupPending(), createUpload(), safeName(), deleteObject(), encodeKey(), getObject(), headObject(), objectUrl() (+3 more)

### Community 26 - "confirmUpload"
Cohesion: 0.27
Nodes (10): assertTest(), confirmUpload(), fileContent(), fileDownloadUrl(), filePageImage(), getFile(), getFilePages(), readyFile() (+2 more)

### Community 27 - "next"
Cohesion: 0.26
Nodes (13): FilesPage(), metadata, metadata, NewTaskPage(), FileList(), FileRow, FileOption, TestFiles() (+5 more)

### Community 28 - "services/quiz.ts"
Cohesion: 0.09
Nodes (39): AttemptPage(), metadata, BankQuestion, attemptTotals(), buildAttemptOrder(), displayedToOriginal(), markMcq(), OrderEntry (+31 more)

### Community 29 - "db.ts"
Cohesion: 0.15
Nodes (24): db, main(), nameFromEmail(), @prisma/client, DELETE, POST, DELETE, DUMMY_HASH (+16 more)

### Community 30 - "ApiError"
Cohesion: 0.14
Nodes (24): ApiError, acceptPlan(), getPlan(), rejectPlan(), setupSubjects(), assertQuestionRefs(), createQuiz(), createQuizQuestion() (+16 more)

### Community 31 - "gen-docs.ts"
Cohesion: 0.10
Nodes (19): cell(), flags(), GROUPS, prompts, routes, tools, PROMPTS, bracketOps (+11 more)

### Community 32 - "data.ts"
Cohesion: 0.15
Nodes (21): assertQuestionRelations(), assertQuestionTest(), createPaper(), createQuestion(), deletePaper(), deleteQuestion(), deleteSubject(), deleteTopic() (+13 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "services/calendar.ts"
Cohesion: 0.07
Nodes (50): RFC-5545, availabilitySchema, BLOCK_STATUSES, blockCreateSchema, blockDeleteSchema, blockFields, blockUpdateSchema, boundary (+42 more)

### Community 35 - "command.tsx"
Cohesion: 0.12
Nodes (24): QuestionDialogApi, TimeZonePicker(), OfflineContext, TopicCombobox(), Command(), CommandEmpty(), CommandGroup(), CommandInput() (+16 more)

### Community 36 - "toggle-group.tsx"
Cohesion: 0.33
Nodes (6): class-variance-authority@^0.7.1, class-variance-authority, ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "grades.ts"
Cohesion: 0.27
Nodes (9): GradeBoundary, gradeFor(), parseBoundaries(), TEST_KIND_LABELS, TEST_KINDS, TestKindValue, TestLike, testTotals() (+1 more)

### Community 39 - "next"
Cohesion: 0.31
Nodes (7): metadata, SubjectsPage(), dynamic, metadata, WelcomePage(), listSubjects(), listSubjectPresets()

### Community 40 - "validation.ts"
Cohesion: 0.08
Nodes (29): QUESTION_SOURCES, qBool, adminUserCreateSchema, adminUserUpdateSchema, colour, emailSchema, optionalPercent, paperSchema (+21 more)

### Community 41 - "insights.ts"
Cohesion: 0.15
Nodes (18): DraftItem, FormValues, Logged, MistakeTypeValue, ExportData, addDays(), computeInsights(), computeStreak() (+10 more)

### Community 42 - "Tools"
Cohesion: 0.11
Nodes (19): Calendar, Claude inbox, Data, Docs, Files, Marking, Papers, Question log (+11 more)

### Community 43 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 44 - "quiz-markdown.tsx"
Cohesion: 0.05
Nodes (56): react-markdown@^10.1.0, remark-gfm@^4.0.1, react-markdown, remark-gfm, GET(), DocsHome(), metadata, DocPage() (+48 more)

### Community 45 - "Prompt: Pivot Study Tracker into a study companion"
Cohesion: 0.12
Nodes (16): 10. Data model (propose, then build), 11. Docs, superadmin, deployment, 12. Tests and quality checks, 1. Study timer, 2. Calendar and planning, 3. Tests and results, 4. Files (S3-compatible storage), 5. AI marking and extraction through MCP ("Claude inbox") (+8 more)

### Community 46 - "auth.ts"
Cohesion: 0.07
Nodes (49): BRACKET_KEY, BracketAnswer, bracketConnectSchema, bracketMeSchema, bracketPageSchema, changesTo(), clientIdOf(), entryFrom() (+41 more)

### Community 47 - "stats.ts"
Cohesion: 0.13
Nodes (17): WEAK_TOPIC_COUNT, Aggregate, computeStats(), groupBy(), Stats, StatSubject, StatTopic, SubjectStat (+9 more)

### Community 48 - "offline-timer.ts"
Cohesion: 0.07
Nodes (46): OfflineBanner(), subscribe(), useOnline(), onSubmit(), PracticeButtons(), make(), saveAnswer(), send() (+38 more)

### Community 49 - "Field"
Cohesion: 0.32
Nodes (3): clamp(), Field, Strips()

### Community 50 - "findQuestionPage"
Cohesion: 0.31
Nodes (7): pageOf(), QUESTIONS_PER_PAGE, findQuestionPage(), findQuestions(), questionOrder(), questionWhere(), scoreFilter()

### Community 52 - "refs.ts"
Cohesion: 0.43
Nodes (7): Plain, resolvePaper(), resolveRefs(), resolveSubject(), resolveTask(), resolveTopic(), topicById()

### Community 54 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, build:seed, db:deploy, db:migrate, db:seed, dev, docs:gen (+7 more)

### Community 55 - "Study Tracker"
Cohesion: 0.13
Nodes (14): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+6 more)

### Community 56 - "(app)/page.tsx"
Cohesion: 0.20
Nodes (18): InboxPage(), metadata, TaskList, TaskRows(), metadata, TodayPage(), metadata, Row() (+10 more)

### Community 57 - "helpers.ts"
Cohesion: 0.19
Nodes (8): port, @playwright/test, ADMIN_EMAIL, ADMIN_PASSWORD, createToken(), expectToday(), login(), mcpCall()

### Community 58 - "app-shell.tsx"
Cohesion: 0.10
Nodes (26): @las-vejas/field@^0.3.0, @las-vejas/field, AppLayout(), dynamic, AppShell(), find(), HIT_ICONS, MORE (+18 more)

### Community 59 - "event-sheet.tsx"
Cohesion: 0.40
Nodes (4): Bracket, Connecting, What is copied, When

### Community 60 - "services/timer.ts"
Cohesion: 0.16
Nodes (26): SettingsInput, allowedEvents(), computeTimerState(), advance(), ms(), phaseDuration(), workPeriodAt(), replaceDoneTime() (+18 more)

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

### Community 68 - "vitest"
Cohesion: 0.40
Nodes (4): checkQuestionRelations(), csTopic, kinematics, physics

### Community 69 - "app"
Cohesion: 0.29
Nodes (7): build, env_file, ports, restart, context, secrets, app

### Community 70 - "Study timer"
Cohesion: 0.20
Nodes (9): Alerts, Daily goal and streak, Modes, Offline, Sessions, Stats, Study timer, Tags (+1 more)

### Community 71 - "question-dialog.tsx"
Cohesion: 0.09
Nodes (59): @hookform/resolvers, react-hook-form, submit(), submit(), changeRole(), decide(), patch(), Defaults (+51 more)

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
- **8 isolated node(s):** `RFC-6749`, `RFC-7009`, `RFC-7591`, `RFC-9728`, `RFC-8414` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 665 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `requireUser` to `progress/page.tsx`, `question-dialog.tsx`, `button.tsx`, `api.ts`, `react`, `vitest`, `csv.ts`, `dependencies`, `oauth.ts`, `Button`, `package.json`, `tests/[id]/page.tsx`, `timezone.ts`, `profile-menu.tsx`, `auth.ts`, `getBaseUrl`, `next`, `services/quiz.ts`, `db.ts`, `next`, `quiz-markdown.tsx`, `auth.ts`, `offline-timer.ts`, `(app)/page.tsx`, `app-shell.tsx`, `topics/page.tsx`, `question-dialog.tsx`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **What connects `RFC-6749`, `RFC-7009`, `RFC-7591` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `question-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0992063492063492 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `progress/page.tsx`, `question-dialog.tsx`, `button.tsx`, `vitest`, `requireUser`, `dependencies`, `Button`, `package.json`, `tests/[id]/page.tsx`, `charts.tsx`, `profile-menu.tsx`, `auth.ts`, `command.tsx`, `toggle-group.tsx`, `quiz-markdown.tsx`, `offline-timer.ts`, `Field`, `(app)/page.tsx`, `tooltip.tsx`, `topics/page.tsx`, `question-dialog.tsx`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `marking.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09158186864014801 - nodes in this community are weakly interconnected._
- **Why does `ApiError` connect `ApiError` to `pdf.ts`, `marking.ts`, `api.ts`, `csv.ts`, `requireUser`, `oauth.ts`, `api.ts`, `ops/study.ts`, `tests/[id]/page.tsx`, `admin-storage.ts`, `services/files.ts`, `getBaseUrl`, `storage.ts`, `confirmUpload`, `services/quiz.ts`, `db.ts`, `data.ts`, `services/calendar.ts`, `validation.ts`, `auth.ts`, `refs.ts`, `(app)/page.tsx`, `services/timer.ts`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10588235294117647 - nodes in this community are weakly interconnected._