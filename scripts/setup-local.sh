#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
umask 077
if [ -e .env ]; then
  printf '%s\n' '.env ya existe; no se modificó.'
  exit 0
fi
password=$(openssl rand -hex 32)
(set -C; printf 'POSTGRES_PASSWORD=%s\nHTTP_PORT=8080\n' "$password" > .env)
printf '%s\n' 'Configuración local creada. Ejecuta docker compose up -d --build.'
