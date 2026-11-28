# Self-hosting

Study Tracker is a Next.js app with a PostgreSQL database, shipped as a Docker image. The full guide, including Orchard deployment, is in the project's `README.md`. This page is the short version.

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `SESSION_SECRET` | yes | At least 32 random characters; signs session cookies. `openssl rand -base64 48` |
| `SUPERADMIN_EMAIL` | first start | Email of the first superadmin |
| `SUPERADMIN_PASSWORD` | first start | Their password (8+ characters). Only used when the account is created. `APP_PASSWORD` is still accepted for older setups |
| `SUPERADMIN_RESET_PASSWORD` | no | `true` resets the superadmin's password from `SUPERADMIN_PASSWORD` on start. Remove it afterwards |
| `APP_URL` | recommended | Public URL, e.g. `https://study.example.com`. Used in OAuth metadata and the MCP URL shown in Settings. Without it the app works it out from proxy headers |
| `COOKIE_SECURE` | no | `false` only if you serve the app over plain HTTP |
| `NODE_ENV` | no | `production` in the image |

## Start-up

On every start the container:

1. applies database migrations (`prisma migrate deploy`)
2. makes sure the superadmin exists, and gives a brand-new superadmin the starting subjects
3. starts the server on port 3000

`GET /api/health` returns 200 when the database is reachable, otherwise 503.

## Upgrading from the single-user version

The migration keeps all existing subjects and questions and gives them to a placeholder owner. On the next start, the account from `SUPERADMIN_EMAIL` takes them over. Set `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD` (or keep `APP_PASSWORD`) before upgrading.

## Behind a proxy

For claude.ai to connect, the app must be reachable over HTTPS from the internet, and `/.well-known/*`, `/oauth/*` and `/api/mcp` must not be blocked.
