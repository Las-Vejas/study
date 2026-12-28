# Graph Report - study  (2026-12-28)

## Corpus Check
- 350 files · ~148,036 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .example 1, .toml 1)

## Summary
- 2200 nodes · 7425 edges · 112 communities (104 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f25b4dfe`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- progress/page.tsx
- question-dialog.tsx
- pdf.ts
- api
- marking.ts
- api.ts
- question-editor.tsx
- sessions-list.tsx
- csv.ts
- Screen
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
- api.ts
- next
- getBaseUrl
- ApiError
- files/[id]/page.tsx
- next
- schemas/quiz.ts
- db.ts
- services/quiz.ts
- docs.ts
- data.ts
- Routes
- services/calendar.ts
- command.tsx
- cn
- components.json
- grades.ts
- next
- validation.ts
- stats.ts
- Tools
- compilerOptions
- quiz-figures.ts
- Prompt: Pivot Study Tracker into a study companion
- auth.ts
- calendar-view.tsx
- offline-timer.ts
- tests.ts
- topics/[id]/page.tsx
- test-dialog.tsx
- scripts
- Study Tracker
- (app)/page.tsx
- helpers.ts
- app-shell.tsx
- event-sheet.tsx
- services/timer.ts
- quiz-markdown.tsx
- AI assistants (MCP)
- topics/page.tsx
- Quiz
- upload-client.ts
- subject-presets.ts
- ConfirmDialog
- vitest
- app
- Study timer
- question-dialog.tsx
- db
- minio
- Claude inbox
- Deploying on Orchard
- bank/page.tsx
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
- proxy.ts
- index.ts
- services/common.ts
- quiz/page.tsx
- eslint.config.mjs
- block-time.ts
- attempt/[id]/page.tsx

## God Nodes (most connected - your core abstractions)
1. `Button()` - 134 edges
2. `ApiError` - 125 edges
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
- `main()` --calls--> `hashPassword()`  [EXTRACTED]
  prisma/seed.ts → src/lib/password.ts
- `main()` --calls--> `createStarterSubjects()`  [EXTRACTED]
  prisma/seed.ts → src/lib/starter.ts

## Import Cycles
- None detected.

## Communities (112 total, 8 thin omitted)

### Community 0 - "progress/page.tsx"
Cohesion: 0.18
Nodes (20): NotFound(), metadata, VIEWS, EmptyState(), MeterRows(), Count(), ChangeRow(), InsightsSection() (+12 more)

### Community 1 - "question-dialog.tsx"
Cohesion: 0.16
Nodes (30): AdminExtras(), Stat(), Draft, DraftReview(), QuizMarkdown(), Attempt, AttemptQuestion, OptionList() (+22 more)

### Community 2 - "pdf.ts"
Cohesion: 0.29
Nodes (10): CACHE_DIR, cachedPdf(), exists(), forgetPdf(), pdfPageCount(), pdfText(), pruneCache(), renderPdfPage() (+2 more)

### Community 3 - "api"
Cohesion: 0.08
Nodes (30): LoginForm(), onSubmit(), LoginPage(), metadata, metadata, OfflinePage(), saveLimits(), saveUser() (+22 more)

### Community 4 - "marking.ts"
Cohesion: 0.08
Nodes (47): metadata, TaskPage(), TaskActions(), act(), refineFigures(), draftAcceptSchema, draftItemUpdateSchema, draftListSchema (+39 more)

### Community 5 - "api.ts"
Cohesion: 0.12
Nodes (20): POST, POST(), dynamic, Ctx, DELETE, GET, Ctx, SESSION_COOKIE (+12 more)

### Community 6 - "question-editor.tsx"
Cohesion: 0.16
Nodes (26): DocsLayout(), DocsNav(), hrefFor(), FileViewer(), changeRole(), ViewerFile, NewTaskForm(), Field() (+18 more)

### Community 7 - "sessions-list.tsx"
Cohesion: 0.16
Nodes (6): SessionRow, SessionsList(), DropdownMenu(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuTrigger()

### Community 8 - "csv.ts"
Cohesion: 0.09
Nodes (24): POST, createdAtSchema, CSV_COLUMNS, CsvColumn, CsvRow, describe(), ImportResult, ImportRowError (+16 more)

### Community 9 - "Screen"
Cohesion: 0.23
Nodes (10): dayName(), ProgressAnswer, ProgressScreen(), Screen(), SettingsScreen(), SettingsSection, Thumb(), ClientUser (+2 more)

### Community 10 - "dependencies"
Cohesion: 0.06
Nodes (35): dependencies, aws4fetch@^1.0.20, cmdk@^1.1.1, cn@^0.5.2, fflate@^0.8.3, @hookform/resolvers@^7.0.9, katex@^0.19.1, lucide-react@^1.83.0 (+27 more)

### Community 11 - "oauth.ts"
Cohesion: 0.11
Nodes (31): RFC-6749, RFC-7009, RFC-7591, GET, POST, POST(), AuthorizePage(), dynamic (+23 more)

### Community 12 - "api.ts"
Cohesion: 0.09
Nodes (34): @modelcontextprotocol/sdk@^1.32.2, @modelcontextprotocol/sdk, server-only, DELETE, dynamic, GET, handle(), POST (+26 more)

### Community 13 - "ops/study.ts"
Cohesion: 0.11
Nodes (31): zod, saveAnswer(), clientId, dateTime(), id(), optionalDateTime(), optionalText(), qInt() (+23 more)

### Community 14 - "Button"
Cohesion: 0.16
Nodes (33): AdminUserRow, CreateUserDialog(), submit(), Pending, SetPasswordDialog(), submit(), BlockDialog(), EventDialog() (+25 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (28): devDependencies, esbuild@^0.28.2, @playwright/test@^1.65.1, prisma@^6.19.3, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @tailwindcss/typography@^0.5.20, tsx@^4.23.15 (+20 more)

### Community 16 - "tests/[id]/page.tsx"
Cohesion: 0.15
Nodes (31): ACTION_LABELS, AdminPage(), formatBytes(), formatUptime(), metadata, DataPage(), metadata, metadata (+23 more)

### Community 17 - ""User""
Cohesion: 0.05
Nodes (70): "Paper", Paper_subjectId_code_key, "QuestionLog", QuestionLog_subjectId_createdAt_idx, QuestionLog_topicId_idx, "Subject", Subject_name_key, "Subtopic" (+62 more)

### Community 18 - "timezone.ts"
Cohesion: 0.12
Nodes (33): metadata, TimerPage(), BlockOption, pad(), toDateInput(), BLOCK_DONE_RATIO, BlockStatus, blockStatus() (+25 more)

### Community 19 - "admin-storage.ts"
Cohesion: 0.31
Nodes (8): storageLimitsSchema, userQuotaSchema, adminSetStorageLimits(), adminSetUserQuota(), adminStorageOverview(), getStorageLimits(), setting(), storageHealth()

### Community 20 - "charts.tsx"
Cohesion: 0.14
Nodes (24): ProgressPage(), Axis(), BarPoint, Bars(), edge(), Grow(), Line(), Meter() (+16 more)

### Community 21 - "profile-menu.tsx"
Cohesion: 0.24
Nodes (8): next-themes@^0.4.6, next-themes, metadata, RootLayout(), viewport, PwaRegister(), ThemeProvider(), Toaster()

### Community 22 - "api.ts"
Cohesion: 0.11
Nodes (25): Ctx, DELETE, POST, DELETE, dynamic, GET, PATCH, POST (+17 more)

### Community 23 - "next"
Cohesion: 0.11
Nodes (19): nextConfig, lucide-react, next, react, sonner, metadata, SettingsPage(), AppearancePanel() (+11 more)

### Community 24 - "getBaseUrl"
Cohesion: 0.11
Nodes (18): RFC-8414, dynamic, GET(), dynamic, GET(), GET(), GET(), GET() (+10 more)

### Community 25 - "ApiError"
Cohesion: 0.20
Nodes (26): ApiError, assertTest(), cleanupPending(), confirmUpload(), createUpload(), DEFAULT_MAX_FILE_BYTES, DEFAULT_QUOTA_BYTES, deleteFile() (+18 more)

### Community 26 - "files/[id]/page.tsx"
Cohesion: 0.50
Nodes (4): FilePage(), metadata, notFound(), getFile()

### Community 27 - "next"
Cohesion: 0.25
Nodes (14): FilesPage(), metadata, metadata, NewTaskPage(), FileList(), FileRow, FileOption, TestFiles() (+6 more)

### Community 28 - "schemas/quiz.ts"
Cohesion: 0.21
Nodes (14): answerSchema, attemptStartSchema, checkFiguresIn(), checkQuestion(), extractedSaveSchema, generationContextSchema, practiceSchema, questionFields (+6 more)

### Community 29 - "db.ts"
Cohesion: 0.14
Nodes (26): @prisma/client@^6.19.3, db, main(), nameFromEmail(), @prisma/client, POST, PATCH, DELETE (+18 more)

### Community 30 - "services/quiz.ts"
Cohesion: 0.19
Nodes (17): assertQuestionRefs(), attemptInclude, createQuiz(), createQuizQuestion(), createRetryWrongQuiz(), createWeakestQuiz(), deleteQuizQuestion(), getGenerationContext() (+9 more)

### Community 31 - "docs.ts"
Cohesion: 0.08
Nodes (28): react-markdown@^10.1.0, react-markdown, lines, Topic, cell(), flags(), GROUPS, prompts (+20 more)

### Community 32 - "data.ts"
Cohesion: 0.15
Nodes (21): checkQuestionRelations(), assertQuestionRelations(), assertQuestionTest(), createPaper(), createQuestion(), deletePaper(), deleteQuestion(), deleteSubject() (+13 more)

### Community 33 - "Routes"
Cohesion: 0.08
Nodes (23): Account and other routes, Authentication, Calendar, Claude inbox, Data, Files, HTTP API, Marking (+15 more)

### Community 34 - "services/calendar.ts"
Cohesion: 0.13
Nodes (27): RFC-5545, acceptPlan(), assertTest(), blockInclude, BlockRow, blockView(), BlockView, calendarFeed() (+19 more)

### Community 35 - "command.tsx"
Cohesion: 0.09
Nodes (24): Avatar(), initials(), clamp(), Field, Strips(), TimeZonePicker(), TopicCombobox(), Command() (+16 more)

### Community 36 - "cn"
Cohesion: 0.11
Nodes (10): class-variance-authority@^0.7.1, class-variance-authority, cn, radix-ui, ScrollArea(), ScrollBar(), ToggleGroupContext, ToggleGroupItem() (+2 more)

### Community 37 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 38 - "grades.ts"
Cohesion: 0.31
Nodes (8): GradeBoundary, gradeFor(), parseBoundaries(), TEST_KINDS, TestKindValue, TestLike, testTotals(), boundaries

### Community 39 - "next"
Cohesion: 0.31
Nodes (7): metadata, SubjectsPage(), dynamic, metadata, WelcomePage(), listSubjects(), listSubjectPresets()

### Community 40 - "validation.ts"
Cohesion: 0.07
Nodes (32): adminUserCreateSchema, adminUserUpdateSchema, colour, emailSchema, loginSchema, optionalPercent, paperUpdateSchema, passwordSchema (+24 more)

### Community 41 - "stats.ts"
Cohesion: 0.08
Nodes (36): DraftItem, FormValues, Logged, MistakeTypeValue, WEAK_TOPIC_COUNT, WEAK_TOPIC_MIN_QUESTIONS, ExportData, addDays() (+28 more)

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
Nodes (15): 11. Docs, superadmin, deployment, 12. Tests and quality checks, 1. Study timer, 2. Calendar and planning, 3. Tests and results, 4. Files (S3-compatible storage), 5. AI marking and extraction through MCP ("Claude inbox"), 6. Quiz (+7 more)

### Community 46 - "auth.ts"
Cohesion: 0.12
Nodes (33): BRACKET_KEY, BracketAnswer, bracketConnectSchema, bracketMeSchema, bracketPageSchema, changesTo(), clientIdOf(), entryFrom() (+25 more)

### Community 47 - "calendar-view.tsx"
Cohesion: 0.15
Nodes (28): 10. Data model (propose, then build), metadata, PlanPage(), CalendarView(), navigate(), step(), EventChip(), rangeFor() (+20 more)

### Community 48 - "offline-timer.ts"
Cohesion: 0.10
Nodes (33): OfflineBanner(), subscribe(), useOnline(), QuestionForm(), onSubmit(), send(), SyncManager(), ActionResult (+25 more)

### Community 49 - "tests.ts"
Cohesion: 0.12
Nodes (28): availabilitySchema, BLOCK_STATUSES, blockCreateSchema, blockDeleteSchema, blockFields, blockUpdateSchema, boundary, planContextSchema (+20 more)

### Community 50 - "topics/[id]/page.tsx"
Cohesion: 0.16
Nodes (20): metadata, QuestionsPage(), metadata, TopicDetailPage(), BracketAutoSync(), FilterLink, FilterLinks(), Pager() (+12 more)

### Community 52 - "test-dialog.tsx"
Cohesion: 0.22
Nodes (16): save(), CatalogContext, useCatalog(), start(), FilePicker(), Kind, KINDS, TestDialog() (+8 more)

### Community 54 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, build:seed, db:deploy, db:migrate, db:seed, dev, docs:gen (+8 more)

### Community 55 - "Study Tracker"
Cohesion: 0.13
Nodes (14): Docs for people and agents, Environment variables, Local setup with Docker, Local setup without Docker, MCP server, Notes, One definition per operation, Project structure (+6 more)

### Community 56 - "(app)/page.tsx"
Cohesion: 0.13
Nodes (29): CalendarPage(), metadata, InboxPage(), metadata, TaskList, TaskRows(), metadata, TodayPage() (+21 more)

### Community 57 - "helpers.ts"
Cohesion: 0.19
Nodes (8): port, @playwright/test, ADMIN_EMAIL, ADMIN_PASSWORD, createToken(), expectToday(), login(), mcpCall()

### Community 58 - "app-shell.tsx"
Cohesion: 0.07
Nodes (44): @las-vejas/field@^0.3.0, @las-vejas/field, AppLayout(), dynamic, AppShell(), find(), HIT_ICONS, MORE (+36 more)

### Community 59 - "event-sheet.tsx"
Cohesion: 0.40
Nodes (4): Bracket, Connecting, What is copied, When

### Community 60 - "services/timer.ts"
Cohesion: 0.13
Nodes (31): SettingsInput, allowedEvents(), computeTimerState(), advance(), ms(), Phase, phaseAt(), phaseDuration() (+23 more)

### Community 61 - "quiz-markdown.tsx"
Cohesion: 0.20
Nodes (14): COLOURS, FigureError(), fmt(), niceStep(), PAD, padRange(), QuizDrawing(), QuizGraph() (+6 more)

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

### Community 66 - "subject-presets.ts"
Cohesion: 0.24
Nodes (11): bracketTopics(), missingTopics(), physicsTopics, SEED_SUBJECTS, SeedSubject, CUSTOM_SUBJECT_COLOURS, plain(), SUBJECT_PRESETS (+3 more)

### Community 67 - "ConfirmDialog"
Cohesion: 0.30
Nodes (11): ConfirmDialog(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader() (+3 more)

### Community 68 - "vitest"
Cohesion: 0.29
Nodes (4): vitest, csTopic, kinematics, physics

### Community 69 - "app"
Cohesion: 0.29
Nodes (7): build, env_file, ports, restart, context, secrets, app

### Community 70 - "Study timer"
Cohesion: 0.20
Nodes (9): Alerts, Daily goal and streak, Modes, Offline, Sessions, Stats, Study timer, Tags (+1 more)

### Community 71 - "question-dialog.tsx"
Cohesion: 0.16
Nodes (32): @hookform/resolvers, react-hook-form, TextField(), ProfileForm(), Values, describeAgent(), PasswordValues, SecurityPanel() (+24 more)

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

### Community 76 - "bank/page.tsx"
Cohesion: 0.23
Nodes (11): BankPage(), metadata, metadata, QuizDetail(), DeleteQuizButton(), stripQuizMarkdown(), DIFFICULTY_LABELS, ORIGIN_LABELS (+3 more)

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
Cohesion: 0.21
Nodes (10): Defaults, emptyValues(), QuestionDialogApi, QuestionDialogContext, readLastUsed(), valuesFromQuestion(), OfflineContext, MISTAKE_TYPES (+2 more)

### Community 84 - "lib/quiz.ts"
Cohesion: 0.28
Nodes (11): attemptTotals(), buildAttemptOrder(), displayedToOriginal(), markMcq(), OrderEntry, seededRandom(), shuffle(), answerQuestion() (+3 more)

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

### Community 105 - "proxy.ts"
Cohesion: 0.27
Nodes (9): createSessionToken(), encoder, hmacKey(), verifySessionToken(), config, isPublic(), proxy(), PUBLIC_PATHS (+1 more)

### Community 106 - "index.ts"
Cohesion: 0.25
Nodes (7): bracketOps, calendarOps, catalogOps, fileOps, inboxOps, quizOps, studyOps

### Community 107 - "services/common.ts"
Cohesion: 0.32
Nodes (7): assertStudyBlock(), isUniqueViolation(), createSession(), deleteSession(), focusedSeconds(), getSession(), updateSession()

### Community 108 - "quiz/page.tsx"
Cohesion: 0.43
Nodes (6): metadata, QuizPage(), PracticeButtons(), make(), StartQuizButton(), listQuizzes()

### Community 109 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.6, eslint, eslint-config-next

### Community 110 - "block-time.ts"
Cohesion: 0.60
Nodes (5): missingBlockTime(), doneClientId(), logDoneBlocks(), replaceDoneTime(), unlogDoneBlocks()

### Community 111 - "attempt/[id]/page.tsx"
Cohesion: 0.67
Nodes (3): AttemptPage(), metadata, getAttempt()

## Knowledge Gaps
- **8 isolated node(s):** `../tsconfig.json`, `RFC-8414`, `RFC-9728`, `RFC-9728`, `RFC-7591` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 668 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `progress/page.tsx`, `question-dialog.tsx`, `api`, `marking.ts`, `api.ts`, `question-editor.tsx`, `sessions-list.tsx`, `csv.ts`, `Screen`, `dependencies`, `oauth.ts`, `Button`, `package.json`, `tests/[id]/page.tsx`, `timezone.ts`, `charts.tsx`, `profile-menu.tsx`, `api.ts`, `files/[id]/page.tsx`, `next`, `db.ts`, `docs.ts`, `next`, `calendar-view.tsx`, `offline-timer.ts`, `topics/[id]/page.tsx`, `test-dialog.tsx`, `(app)/page.tsx`, `app-shell.tsx`, `topics/page.tsx`, `question-dialog.tsx`, `bank/page.tsx`, `question-dialog.tsx`, `proxy.ts`, `quiz/page.tsx`, `attempt/[id]/page.tsx`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **What connects `../tsconfig.json`, `RFC-8414`, `RFC-9728` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `api` be split into smaller, more focused modules?**
  _Cohesion score 0.07575757575757576 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `ops/study.ts` to `marking.ts`, `csv.ts`, `dependencies`, `api.ts`, `package.json`, `admin-storage.ts`, `api.ts`, `getBaseUrl`, `ApiError`, `schemas/quiz.ts`, `db.ts`, `services/quiz.ts`, `data.ts`, `services/calendar.ts`, `validation.ts`, `quiz-figures.ts`, `auth.ts`, `tests.ts`, `services/timer.ts`, `question-dialog.tsx`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `marking.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08013468013468013 - nodes in this community are weakly interconnected._
- **Why does `ApiError` connect `ApiError` to `pdf.ts`, `marking.ts`, `csv.ts`, `oauth.ts`, `api.ts`, `ops/study.ts`, `tests/[id]/page.tsx`, `admin-storage.ts`, `api.ts`, `files/[id]/page.tsx`, `db.ts`, `services/quiz.ts`, `data.ts`, `services/calendar.ts`, `validation.ts`, `auth.ts`, `calendar-view.tsx`, `tests.ts`, `topics/[id]/page.tsx`, `(app)/page.tsx`, `services/timer.ts`, `subject-presets.ts`, `bank/page.tsx`, `lib/quiz.ts`, `services/common.ts`, `attempt/[id]/page.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11561561561561562 - nodes in this community are weakly interconnected._