const WEAK_SECRETS = new Set(['secret-key', 'your-secret-key-here', 'change_this_secret'])

export function assertProductionEnv() {
  if (process.env.NODE_ENV !== 'production') return
  if (process.env.NEXT_PHASE === 'phase-production-build') return
  if ((process.env.NEXTAUTH_URL || '').includes('localhost')) return

  const secret = process.env.NEXTAUTH_SECRET || ''
  if (!secret || secret.length < 32 || WEAK_SECRETS.has(secret)) {
    throw new Error('生产环境必须设置至少 32 位的强随机 NEXTAUTH_SECRET')
  }

  const databaseUrl = process.env.DATABASE_URL || ''
  if (databaseUrl.startsWith('file:')) {
    console.warn('[env] 生产环境仍在使用 SQLite。上线前请迁移到 PostgreSQL。')
  }
}
