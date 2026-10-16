#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_DIR="${BACKUP_DIR:-$ROOT/backups}"
mkdir -p "$BACKUP_DIR"

if [[ "${DATABASE_URL:-}" == postgresql* || "${POSTGRES_DATABASE_URL:-}" == postgresql* ]]; then
  URL="${POSTGRES_DATABASE_URL:-$DATABASE_URL}"
  FILE="$BACKUP_DIR/wcso-$STAMP.sql"
  pg_dump "$URL" > "$FILE"
  echo "PostgreSQL 已备份: $FILE"
else
  SRC="$ROOT/prisma/dev.db"
  FILE="$BACKUP_DIR/dev-$STAMP.db"
  if [[ -f "$SRC" ]]; then
    cp "$SRC" "$FILE"
    echo "SQLite 已备份: $FILE"
  else
    echo "未找到 prisma/dev.db，跳过数据库备份"
  fi
fi

if [[ "${BACKUP_UPLOADS:-}" == "1" && -d "$ROOT/public/uploads" ]]; then
  tar -czf "$BACKUP_DIR/uploads-$STAMP.tar.gz" -C "$ROOT/public" uploads
  echo "上传文件已备份: $BACKUP_DIR/uploads-$STAMP.tar.gz"
else
  echo "已跳过 uploads 打包（体积较大）。需要时执行: BACKUP_UPLOADS=1 npm run backup"
fi

cp "$ROOT/data/content-map.json" "$BACKUP_DIR/content-map-$STAMP.json"
echo "Content Map 已备份: $BACKUP_DIR/content-map-$STAMP.json"
