#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
pattern='-----BEGIN ([A-Z0-9]+ )*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}|(AKIA|ASIA)[A-Z0-9]{16}|(sk_live|rk_live)_[A-Za-z0-9]{16,}|xox[baprs]-[0-9A-Za-z-]{12,}'
scan() {
 if git grep -E -l -e "$pattern" "$@" -- . ':!scripts/scan-secrets.sh'; then
  echo 'Posible secreto en las rutas listadas; no publicar.' >&2
  exit 1
 else
  code=$?
  [ "$code" -eq 1 ] || exit "$code"
 fi
}
scan --cached
for commit in $(git rev-list --all); do scan "$commit"; done
echo 'Sin coincidencias en los patrones de alto riesgo del índice y el historial.'
