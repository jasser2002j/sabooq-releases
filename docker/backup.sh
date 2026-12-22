#!/bin/sh
# Periodic PostgreSQL backup for docker-compose.yml (service "backup").
set -eu
KEEP_DAYS="${BACKUP_KEEP_DAYS:-14}"
INTERVAL="${BACKUP_INTERVAL_SECONDS:-86400}"
mkdir -p /backups
while true; do
  stamp="$(date -u +%Y%m%d-%H%M%S)"
  target="/backups/sabooq-${stamp}.dump"
  if pg_dump --format=custom --no-owner --file="${target}.partial"; then
    mv "${target}.partial" "${target}"
    echo "{\"level\":\"info\",\"event\":\"backup.ok\",\"file\":\"${target}\",\"bytes\":$(wc -c < "${target}")}"
  else
    rm -f "${target}.partial"
    echo "{\"level\":\"error\",\"event\":\"backup.failed\",\"file\":\"${target}\"}"
  fi
  find /backups -name 'sabooq-*.dump' -type f -mtime "+${KEEP_DAYS}" -delete
  sleep "${INTERVAL}"
done
