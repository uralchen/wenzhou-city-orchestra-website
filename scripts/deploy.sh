#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [[ "${NODE_ENV:-}" == "production" && -z "${NEXTAUTH_SECRET:-}" ]]; then
  echo "生产环境缺少 NEXTAUTH_SECRET" >&2
  exit 1
fi

npm ci
npx prisma generate

if [[ "${DATABASE_URL:-}" == postgresql* ]]; then
  npx prisma db push
else
  npx prisma migrate deploy
fi

npm run build
npx pm2 startOrReload ecosystem.config.js
npx pm2 save
echo "部署完成"
