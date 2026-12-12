#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
: "${CREATORHUB_TEST_DATABASE_URL:?Se requiere una base desechable *_test}"
node --input-type=module -e 'if(!new URL(process.env.CREATORHUB_TEST_DATABASE_URL).pathname.endsWith("_test")) process.exit(1)'
export NEXT_TELEMETRY_DISABLED=1
logs="$(mktemp -d)"
chmod 700 "$logs"
api= web= smtp=
cleanup() {
  for pid in "$api" "$web" "$smtp"; do
    [ -z "$pid" ] || kill "$pid" 2>/dev/null || true
  done
  rm -rf "$logs"
}
trap cleanup EXIT
export CREATORHUB_E2E_MAIL_FILE="$logs/message.eml"
export CREATORHUB_E2E_STAFF_PASSWORD="$(node --input-type=module -e "import {randomBytes} from 'node:crypto'; console.log(randomBytes(24).toString('base64url'))")"
node apps/api/src/seed-staff-e2e.ts
python tests/smtp_sink.py "$CREATORHUB_E2E_MAIL_FILE" 3325 >"$logs/smtp.log" 2>&1 & smtp=$!
DATABASE_URL="$CREATORHUB_TEST_DATABASE_URL" PORT=3001 NODE_ENV=development AUTH_ENABLE=true DEVELOPMENT_PAYMENT_MODE=sandbox \
 AUTH_ORIGIN=http://127.0.0.1:3300 AUTH_TERMS_VERSION=fixture-v1 AUTH_TERMS_URL=https://example.test/terms \
 AUTH_SMTP_URL=smtp://127.0.0.1:3325 AUTH_MAIL_FROM=creatorhub@example.test \
 node apps/api/src/server.ts >"$logs/api.log" 2>&1 & api=$!
(cd apps/web; CREATORHUB_SHOW_ACCOUNTS=true INTERNAL_API_ORIGIN=http://127.0.0.1:3001 exec ./node_modules/.bin/next start --hostname 127.0.0.1 --port 3300) >"$logs/web.log" 2>&1 & web=$!
waited=0
until curl -fsS http://127.0.0.1:3001/api/auth/config >/dev/null 2>&1 && curl -fsS http://127.0.0.1:3300/ingresar >/dev/null 2>&1; do
  waited=$((waited+1))
  if [ "$waited" -ge 30 ]; then cat "$logs/api.log" "$logs/web.log"; exit 1; fi
  sleep 1
done
python tests/accounts.e2e.py
