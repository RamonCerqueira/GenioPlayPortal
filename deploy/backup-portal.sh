#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/var/backups/genioplay-portal"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
DB_NAME="genioplay_portal"

mkdir -p "$BACKUP_DIR"

pg_dump -U postgres -Fc "$DB_NAME" > "$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.dump"

# Retenção de 14 dias
find "$BACKUP_DIR" -name "${DB_NAME}_*.dump" -type f -mtime +14 -delete

echo "[OK] Backup criado: $BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.dump"
