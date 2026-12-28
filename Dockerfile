# syntax=docker/dockerfile:1

# ---- Base: Node on Alpine with OpenSSL for the Prisma engines ----
FROM node:24-alpine AS base
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ---- Dependencies (cached unless package files or the schema change) ----
FROM base AS deps
COPY package.json package-lock.json .npmrc ./
# The schema is needed because `npm ci` runs `prisma generate` (postinstall).
COPY prisma/schema.prisma ./prisma/schema.prisma
# --include=dev: the build needs devDependencies (Tailwind loader, TypeScript, Prisma CLI,
# esbuild). Hosts such as Orchard pass NODE_ENV=production into the build, which would
# otherwise make npm skip them. Nothing from here reaches the runtime image except the
# traced standalone output.
# @las-vejas/field is a private GitHub package: the token is mounted for this step
# only and never ends up in a layer.
RUN --mount=type=secret,id=NODE_AUTH_TOKEN,env=NODE_AUTH_TOKEN \
  npm ci --include=dev --no-audit --no-fund --//npm.pkg.github.com/:_authToken="$NODE_AUTH_TOKEN"

# ---- Build the Next.js standalone server and the seed script ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build && npm run build:seed

# ---- Prisma CLI only, used for `prisma migrate deploy` at start-up ----
FROM base AS prisma-cli
WORKDIR /opt/prisma-cli
RUN npm init -y >/dev/null \
  && npm install --omit=dev --no-audit --no-fund prisma@6.19.3

# ---- Runtime image ----
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Poppler renders PDF pages to PNG and extracts their text (for Claude and the
# in-app viewer); DejaVu covers PDFs that don't embed their fonts.
RUN apk add --no-cache poppler-utils font-dejavu \
  && addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
# Docs Markdown is read at runtime by /docs/*.md, /llms-full.txt and the MCP read_docs tool.
COPY --from=builder --chown=nextjs:nodejs /app/docs ./docs
COPY --from=builder --chown=nextjs:nodejs /app/dist/seed.js ./dist/seed.js
COPY --from=prisma-cli --chown=nextjs:nodejs /opt/prisma-cli /opt/prisma-cli
COPY --chown=nextjs:nodejs docker-entrypoint.sh ./docker-entrypoint.sh

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

ENTRYPOINT ["./docker-entrypoint.sh"]
