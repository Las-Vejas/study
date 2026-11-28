#!/bin/sh
# Container start-up: apply migrations, seed an empty database, start the server.
set -e

if [ -z "$DATABASE_URL" ]; then
  echo "DATABASE_URL is not set" >&2
  exit 1
fi
if [ -z "$SESSION_SECRET" ]; then
  echo "SESSION_SECRET must be set" >&2
  exit 1
fi

echo "Applying database migrations..."
/opt/prisma-cli/node_modules/.bin/prisma migrate deploy --schema ./prisma/schema.prisma

# Makes sure the superadmin from SUPERADMIN_EMAIL exists. Never overwrites data.
node ./dist/seed.js

echo "Starting Study Tracker on port ${PORT:-3000}..."
exec node server.js
