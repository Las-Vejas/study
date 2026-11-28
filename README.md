<img src="assets/icon.svg" width="64" height="64" alt="">

# Study Tracker

A web app for logging past paper questions, recording your score on each one and seeing which topics need practice. It works on a laptop and on a phone, supports several users, and has an MCP server so AI assistants such as Claude can read your stats and log questions for you.

- **Dashboard**: average score, questions logged this week (in your own time zone), every topic with a progress bar, your 5 weakest topics (with at least 3 questions logged) and a chart per topic, or per subject in the "All subjects" view.
- **Insights**: a 12-week trend, mistake breakdown, scores by command word and by paper, practice streaks, topics to revisit, and topics getting better or worse.
- **Questions**, **Topics**, **Subjects** and **Data** (CSV import and export), as before.
- **Accounts**: each user sees only their own data. A **superadmin** adds and manages users and has a dashboard with app-wide activity, sessions, failed sign-ins, an audit log and system health.
- **Profile card** at the bottom of the sidebar (your initials on a phone). Its menu has Insights, Profile settings, AI connections, Docs, Theme, Superadmin and Sign out.
- **MCP server** at `/api/mcp`. claude.ai and Claude Desktop connect through OAuth (like any custom connector); Claude Code and other CLI clients use personal access tokens.
- **Docs** at `/docs`, for people and for agents: every page is also available as Markdown (`/docs/<page>.md`), and there are `/llms.txt`, `/llms-full.txt` and an MCP `read_docs` tool.

The user documentation lives in [`docs/`](docs). This README covers development and deployment.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, standalone output), TypeScript |
| UI | Tailwind CSS 4, shadcn/ui (Radix), lucide icons, Recharts (dashboard, insights, superadmin) |
| Database | PostgreSQL 16 |
| ORM | Prisma 6 |
| Validation | Zod 4, shared by forms, API routes, MCP tools and CSV import |
| MCP | `@modelcontextprotocol/sdk` (Streamable HTTP, stateless), with OAuth 2.1 implemented in the app |
| Docs | Markdown in `docs/`, rendered with react-markdown |
| Tests | Vitest (logic), Playwright (end-to-end) |

### Why Prisma, not Drizzle

- **Migrations**: `prisma migrate deploy` applies the SQL migrations in `prisma/migrations/` with one command on container start. The SQL is plain and can be edited by hand. For example, the init migration adds a `CHECK` constraint for the score rule, and the users migration moves existing single-user data to the first superadmin.
- **Readable schema**: the whole data model is one short file, `prisma/schema.prisma`.
- **Typed queries**: nested includes and `_count` cover what the pages need.

Drizzle would have given a smaller runtime with no query engine binary. For this app that matters less than having simple migrations.

## Project structure

```
docs/                      user docs (Markdown), served at /docs, /docs/*.md, /llms*.txt and over MCP
prisma/
  schema.prisma            data model
  migrations/              init, then users/sessions/tokens/OAuth/audit (keeps old data)
  seed.ts                  start-up bootstrap: makes sure the superadmin exists
src/
  proxy.ts                 first auth check (signed cookie); lists the public routes
  app/
    login/                 email + password sign-in
    (app)/                 signed-in pages: dashboard, questions, topics, subjects, data,
                           insights, settings, admin (superadmin only)
    docs/                  public docs pages
    oauth/                 OAuth: authorize (consent page), token, register, revoke
    .well-known/           OAuth metadata for MCP clients
    api/                   JSON API, /api/mcp, /api/admin/*, /api/me/*
    llms.txt/, llms-full.txt/
  components/              app shell, profile menu, question dialog, settings, admin, insights, docs
  lib/                     pure logic shared by server, client and tests
    validation.ts          zod schemas (score <= marks, accounts, tokens)
    question-rules.ts      topic/paper must belong to the question's subject
    stats.ts, insights.ts  dashboard and insights calculations
    timezone.ts            week start, days and dates in the user's time zone
    csv.ts                 CSV export and import (skips bad rows)
    session.ts             signed session cookies
    password.ts, tokens.ts scrypt hashing, random tokens, PKCE
  server/
    data.ts                every read/write of study data, always scoped to one user
    auth.ts, bearer.ts     session users (cookie) and token users (MCP)
    mcp.ts                 MCP tools and resources
    oauth.ts, admin.ts, audit.ts, docs.ts …
tests/
  unit/                    Vitest
  e2e/                     Playwright
```

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `SESSION_SECRET` | yes | Signs session cookies. At least 32 random characters: `openssl rand -base64 48` |
| `SUPERADMIN_EMAIL` | first start | Email of the first superadmin. Created on start-up if it does not exist |
| `SUPERADMIN_PASSWORD` | first start | Their password (8+ characters). **Only used when the account is created.** `APP_PASSWORD` from the single-user version still works as a fallback |
| `SUPERADMIN_RESET_PASSWORD` | no | `true` resets that account's password from `SUPERADMIN_PASSWORD` on the next start (if you are locked out). Remove it afterwards |
| `APP_URL` | recommended in production | Public URL, e.g. `https://study.example.com`. Used in OAuth metadata, `llms.txt` and the MCP URL shown in Settings. Without it, the app works it out from `X-Forwarded-*` headers |
| `COOKIE_SECURE` | no | In production the cookie is `Secure` (HTTPS only). Set `false` only when serving over plain HTTP, as the local docker-compose setup does |
| `NODE_ENV` | no | `development` locally, `production` in the image |

docker-compose also reads `POSTGRES_USER`, `POSTGRES_PASSWORD` and `POSTGRES_DB`, plus the optional `APP_PORT` and `DB_PORT`, from `.env`.

## Local setup with Docker

```bash
cp .env.example .env
# Edit .env: POSTGRES_PASSWORD (and the same one in DATABASE_URL), SESSION_SECRET,
# SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD.
docker compose up --build
```

Open http://localhost:3000 and sign in as the superadmin. On every start the container:

1. runs `prisma migrate deploy`
2. runs the bootstrap script (`prisma/seed.ts`): it makes sure the superadmin exists, and gives a brand-new superadmin the starting subjects (Physics 9702 with 26 topics and papers P1–P6, Computer Science 9608, Biology 9700)
3. starts the server on port 3000

Nothing else is changed, so your data is never overwritten. The database lives in the named volume `pgdata`. `docker compose down -v` deletes it.

If port 3000 or 5432 is already in use, set `APP_PORT` or `DB_PORT` in `.env`.

## Local setup without Docker

Needs Node.js 20.9+ (the image uses Node 24) and PostgreSQL. The easiest way to get the database is `docker compose up -d db`.

```bash
cp .env.example .env              # DATABASE_URL should point at localhost
npm install                       # also runs `prisma generate`
npm run db:migrate                # apply migrations
npx tsx --env-file=.env prisma/seed.ts   # create the superadmin (same as on container start)
npm run dev                       # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generates Next.js route types, then `tsc --noEmit` |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright tests |
| `npm run build` | Production build |
| `npm run db:deploy` | `prisma migrate deploy` |

## Upgrading from the single-user version

The `users_auth_mcp` migration keeps every existing subject, topic, paper and question. It gives them to a placeholder owner that cannot sign in. On the next start, the bootstrap script turns that placeholder into the superadmin from `SUPERADMIN_EMAIL`/`SUPERADMIN_PASSWORD`. If those are not set, it falls back to `APP_PASSWORD`, but you still need `SUPERADMIN_EMAIL`. So, before upgrading:

1. Add `SUPERADMIN_EMAIL` (and `SUPERADMIN_PASSWORD`, or keep `APP_PASSWORD`).
2. Deploy. The log shows `Existing data now belongs to superadmin you@example.com.`
3. Sign in with that email and password.

## Users and roles

- **Users** see and change only their own subjects, topics, papers and questions. Every query goes through `src/server/data.ts`, and each function there takes the user's id. Other users' records return 404.
- **Superadmins** have everything a user has, plus `/admin`: users (add, set role, set password, sign out everywhere, disable, delete), app-wide counts, questions per day, active sessions, failed sign-ins, database size, OAuth clients and a log of recent activity. Superadmins see counts, never other users' questions or notes.
- Safety rules: you cannot disable or delete yourself, and the last active superadmin cannot be demoted, disabled or deleted.
- There is no public sign-up. A superadmin adds users with a temporary password, and they change it in Settings.

Sessions are rows in the database, and the cookie holds a signed session id. That means signing out a device, disabling a user or resetting a password takes effect on the next request. The proxy checks the signature and expiry; pages and routes then load the session and user from the database.

Repeated failed sign-ins for the same email and IP are blocked for 15 minutes (10 attempts). The counter is kept in memory, so each replica counts separately.

## Time zones

Each user has an IANA time zone, set from the browser on first sign-in and editable in Settings → Profile. "This week" starts on Monday 00:00 in that zone. Streaks, the weekly trend, the superadmin chart and every date in the UI use it too. The conversion is in `src/lib/timezone.ts` and is tested across daylight saving changes.

## MCP server

`/api/mcp` speaks Streamable HTTP (stateless, JSON responses). Requests need `Authorization: Bearer <token>`:

- **Personal access tokens** (`stp_…`): created in Settings → AI connections, optional expiry, revocable. Used by Claude Code:

  ```bash
  claude mcp add --transport http study-tracker https://<host>/api/mcp --header "Authorization: Bearer stp_…"
  ```

- **OAuth access tokens** (`sto_…`, 1 hour, refresh `str_…` 30 days, rotated on every use). These are for claude.ai / Claude Desktop custom connectors. The client discovers everything from the `401`'s `WWW-Authenticate` header: protected-resource metadata (RFC 9728), authorization-server metadata (RFC 8414), dynamic client registration (RFC 7591), authorization code + PKCE S256, refresh and revocation (RFC 7009). The consent page is `/oauth/authorize`.

Only SHA-256 hashes of tokens and codes are stored. The tools (`list_subjects`, `get_subject`, `log_question`, `list_questions`, `update_question`, `delete_question`, `get_stats`, `get_insights`, `get_topic`, `add_subject`, `add_topic`, `add_paper`, `read_docs`) call the same `data.ts` functions as the web app. That means the same rules apply: score ≤ marks, the topic belongs to the subject, and users only see their own data. Details: [`docs/mcp.md`](docs/mcp.md).

For claude.ai to connect, the app must be reachable over HTTPS, and `APP_URL` should be set.

## Docs for people and agents

| URL | Content |
| --- | --- |
| `/docs`, `/docs/<page>` | Rendered docs with navigation (public) |
| `/docs/<page>.md` | Raw Markdown of a page |
| `/llms.txt` | Index for AI agents ([llmstxt.org](https://llmstxt.org)) |
| `/llms-full.txt` | All pages in one file |
| MCP `read_docs` tool, `docs://study-tracker/<page>` resources | Same pages over MCP |

To add a page, write `docs/<slug>.md` and add it to `src/lib/docs-manifest.ts`.

## Tests

```bash
npm test                          # unit tests, no database needed
npx playwright install chromium   # once
npm run test:e2e                  # starts `next dev` on port 3100
E2E_BASE_URL=http://localhost:3000 npm run test:e2e   # or test a running app (e.g. docker compose)
```

The e2e tests need the database running, and they read `SUPERADMIN_EMAIL`/`SUPERADMIN_PASSWORD` from `.env`. They create a subject, a user and a token with `E2E` in the name and remove them at the end.

Unit tests (`tests/unit`):

- `validation.test.ts`: score cannot exceed marks, plus number coercion and optional fields.
- `question-rules.test.ts`: a question's topic (and paper) must belong to its subject.
- `stats.test.ts`: weighted averages, this-week count (including time zones), weakest topics, most common mistake.
- `insights.test.ts`: streaks, 12-week trend, mistakes, command words, papers, stale and improving/slipping topics.
- `timezone.test.ts`: week start in several zones and across a daylight saving change, local days and dates.
- `csv.test.ts`: import skips bad rows with line-numbered errors, ignores duplicates, round-trips the export.
- `auth-crypto.test.ts`: password hashing, tokens, PKCE (RFC 7636 test vector), allowed OAuth redirect URIs.
- `session.test.ts`: signed cookies (tampering, expiry, wrong secret).

End-to-end tests (`tests/e2e`; desktop, with the smoke tests also on a phone viewport):

- Login redirect and wrong password. Every main page loads. The profile menu opens Insights and Settings.
- Health and docs (`/llms.txt`, `.md` pages, rendered pages) are public; the API is not.
- Full flow: add a subject, a topic and a question. Score > marks is refused, the dashboard shows the data, and the API refuses a topic from another subject.
- Multi-user: the superadmin adds a user in the admin UI. That user gets the starting subjects and cannot read the admin's subjects (404) or admin routes (403/404), and has no Superadmin menu item. Disabling the account ends their session.
- MCP: create a token in Settings, `initialize` and `tools/list`, a rule violation comes back as a tool error, and revoking in the UI makes the token stop working.

## Deploying on Orchard

The app deploys from a GitHub repository. Orchard builds the `Dockerfile`, and the container runs migrations and the bootstrap on start, so there is no separate migration step.

### 1. Create the GitHub repository

```bash
git add -A
git commit -m "Study tracker"
gh repo create study-tracker --private --source . --push   # or create it on github.com and `git push -u origin main`
```

`.env` is in `.gitignore`. Never commit it.

### 2. Connect GitHub to Orchard

In Orchard, open **User settings**, link your GitHub account, and install the Orchard GitHub App on the account or organisation that owns the repository.

### 3. Create the PostgreSQL database

1. Create a project in Orchard (or open one).
2. Create a **Postgres database** in it, e.g. `study-db`, version 16, 1Gi storage.
3. Copy the **in-cluster connection string** from the database's connection details. Don't use the public one, because the app runs inside the cluster.

### 4. Create the deployment

Create a deployment **from GitHub** in the same project and environment:

| Setting | Value |
| --- | --- |
| Repository | `<your-user>/study-tracker`, branch `main` |
| Build type | **Dockerfile** (`Dockerfile`, build context = repo root) |
| Port | `3000` (detected from `EXPOSE 3000`) |
| Health check | HTTP `GET /api/health`. The image also has its own `HEALTHCHECK` on the same path |

### 5. Set the environment variables

Mark the secrets as **secret** so their values are write-only:

| Key | Value | Secret |
| --- | --- | --- |
| `DATABASE_URL` | the in-cluster connection string | yes |
| `SESSION_SECRET` | output of `openssl rand -base64 48` | yes |
| `SUPERADMIN_EMAIL` | your email | no |
| `SUPERADMIN_PASSWORD` | your first password (8+ characters) | yes |
| `APP_URL` | the public HTTPS URL from step 6, e.g. `https://study.example.com` | no |
| `NODE_ENV` | `production` (already the image default) | no |

Don't hard-code any of these in the repository. Changing `SESSION_SECRET` signs everyone out. Changing `SUPERADMIN_PASSWORD` later does nothing unless you also set `SUPERADMIN_RESET_PASSWORD=true` for one start. Use Settings → Security instead.

### 6. Deploy and expose it

1. Start the deployment. The logs show `All migrations have been successfully applied.` and `Created superadmin … with the starting subjects.` (or `Existing data now belongs to superadmin …` when upgrading).
2. Add an **ingress / public domain** so the app is reachable over HTTPS, and set `APP_URL` to it. The session cookie is `Secure`, so use the HTTPS URL. claude.ai can only connect to an HTTPS URL that is reachable from the internet.
3. Open the URL and sign in as the superadmin. `/api/health` should return `{"status":"ok","database":"up"}`.
4. Optional: in Claude, add a custom connector with `https://<your-domain>/api/mcp`.

### 7. Migrations after changes

Migrations run automatically on every container start (`docker-entrypoint.sh`). To change the schema:

1. Edit `prisma/schema.prisma` and run `npm run db:migrate -- --name <change>` locally. This creates a new folder in `prisma/migrations/`.
2. Commit, push and redeploy (or turn on auto-deploy). The new container applies the migration before the server starts.

To apply a migration by hand, open a shell in the running pod and run `/opt/prisma-cli/node_modules/.bin/prisma migrate deploy --schema ./prisma/schema.prisma`.

One replica is enough. With more than one, sign-in rate limiting is counted per replica.

## Notes

- Cambridge 9702 has five papers (P1–P5). P6 is seeded as requested, named "Paper 6", and can be renamed or deleted.
- Importing the same export twice does not duplicate questions: a question that matches an existing one exactly, including `created_at`, is skipped.
- Dark mode follows your system setting. Change it in the profile menu → Theme.
