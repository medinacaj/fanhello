#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
: "${CREATORHUB_TEST_DATABASE_URL:?Requiere una base desechable *_test separada}"
export NEXT_TELEMETRY_DISABLED=1 CREATORHUB_PUBLIC_PREVIEW=true CREATORHUB_SHOW_FIXTURES=true
# Match the API origin compiled into the default Next.js rewrites.
export CREATORHUB_TEST_API_ORIGIN=http://127.0.0.1:3001
logs="$(mktemp -d)"
api= web=
cleanup() {
  for pid in "$api" "$web"; do
    [ -z "$pid" ] || kill "$pid" 2>/dev/null || true
  done
  rm -rf "$logs"
}
trap cleanup EXIT
node apps/api/src/seed-e2e.ts
DATABASE_URL="$CREATORHUB_TEST_DATABASE_URL" PORT=3001 node apps/api/src/server.ts >"$logs/api.log" 2>&1 & api=$!
(cd apps/web; CREATORHUB_PUBLIC_PREVIEW=true INTERNAL_API_ORIGIN=http://127.0.0.1:3001 exec ./node_modules/.bin/next start --hostname 127.0.0.1 --port 3300) >"$logs/web.log" 2>&1 & web=$!
waited=0
until curl -fsS http://127.0.0.1:3001/api/health/ready >/dev/null 2>&1 && curl -fsS http://127.0.0.1:3300/ >/dev/null 2>&1; do
  waited=$((waited+1))
  if [ "$waited" -ge 30 ]; then cat "$logs/api.log" "$logs/web.log"; exit 1; fi
  sleep 1
done
python tests/web.e2e.py
python tests/home-design.e2e.py
