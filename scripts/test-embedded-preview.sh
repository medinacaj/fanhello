#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
: "${CREATORHUB_TEST_DATABASE_URL:?Requires a new isolated test database}"
node --input-type=module -e 'if(!new URL(process.env.CREATORHUB_TEST_DATABASE_URL).pathname.endsWith("_test")) process.exit(1)'
export CREATORHUB_PUBLIC_PREVIEW=true CREATORHUB_SHOW_FIXTURES=true CREATORHUB_PREVIEW_BOOTSTRAP=true CREATORHUB_EMBEDDED_API=true
export AUTH_ENABLE=false DEVELOPMENT_PAYMENT_MODE=disabled NEXT_TELEMETRY_DISABLED=1
export DATABASE_URL="$CREATORHUB_TEST_DATABASE_URL"
unset DATABASE_URL_UNPOOLED POSTGRES_URL_NON_POOLING
pnpm --filter @creatorhub/api preview:db
pnpm --filter @creatorhub/api preview:db
log="$(mktemp)"
web=
cleanup(){ [ -z "$web" ] || kill "$web" 2>/dev/null || true; rm -f "$log"; }
trap cleanup EXIT
(cd apps/web; exec ./node_modules/.bin/next start --hostname 127.0.0.1 --port 3370) >"$log" 2>&1 & web=$!
attempts=0
until curl -fsS http://127.0.0.1:3370/api/health/ready >/dev/null 2>&1; do
 attempts=$((attempts+1))
 if [ "$attempts" -ge 20 ]; then cat "$log"; exit 1; fi
 sleep 1
done
node --input-type=module <<'NODE'
import assert from 'node:assert/strict';
const local='http://127.0.0.1:3370';
const homepage=await fetch(local);
assert.equal(homepage.status,200);
const html=await homepage.text();
assert.match(html,/Vista de prueba/);
assert.match(html,/Del primer boceto a la pieza final/);
assert.match(html,/noindex/);
const feed=await fetch(local+'/api/feed');
assert.equal(feed.status,200);
assert.equal(feed.headers.get('cache-control'),'no-store');
assert.equal((await feed.json()).items.length,2);
for(const path of ['/api/auth/config','/api/auth/sandbox/posts','/sandbox']){
 const response=await fetch(local+path);
 assert.equal(response.status,404,path);
}
console.log('PASS embedded Next.js: fixture PostgreSQL, feed, readiness and disabled auth/payments');
NODE
