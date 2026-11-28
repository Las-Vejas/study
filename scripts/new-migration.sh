#!/bin/sh
# Creates a migration from the difference between the migrations folder and the
# schema, then applies it. Works where `prisma migrate dev` cannot prompt.
# Usage: scripts/new-migration.sh <name>
set -e
name="$1"
[ -n "$name" ] || { echo "usage: $0 <name>" >&2; exit 1; }
dir="prisma/migrations/$(date -u +%Y%m%d%H%M%S)_$name"
shadow="${SHADOW_DATABASE_URL:-$(echo "$DATABASE_URL" | sed 's#/\([^/?]*\)?#/\1_shadow?#')}"
mkdir -p "$dir"
npx prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema.prisma \
  --shadow-database-url "$shadow" --script > "$dir/migration.sql"
echo "Wrote $dir/migration.sql"
npx prisma migrate deploy
npx prisma generate >/dev/null
