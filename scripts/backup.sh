#!/bin/sh
# Konsistentes Online-Backup der SQLite-Datenbank (App muss nicht gestoppt werden).
# Aufruf im Projektordner: ./scripts/backup.sh [ZIELORDNER]
set -eu

backup_dir="${1:-backups}"
backup_name="bounty-$(date +%Y%m%d-%H%M%S).db"

mkdir -p "$backup_dir"

docker compose exec -T bounty node --disable-warning=ExperimentalWarning -e "
  const { DatabaseSync } = require('node:sqlite');
  new DatabaseSync('/app/data/bounty.db').exec(\"VACUUM INTO '/tmp/${backup_name}'\");
"
docker compose cp "bounty:/tmp/${backup_name}" "${backup_dir}/${backup_name}"
docker compose exec -T bounty rm -f "/tmp/${backup_name}"

echo "Backup erstellt: ${backup_dir}/${backup_name}"
