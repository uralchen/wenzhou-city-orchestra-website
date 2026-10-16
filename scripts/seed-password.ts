export function resolveSeedPassword() {
  const password = process.env.SEED_PASSWORD
  if (process.env.NODE_ENV === 'production' && (!password || password === '123456')) {
    throw new Error('生产环境禁止使用默认密码 123456，请设置环境变量 SEED_PASSWORD')
  }
  return password || '123456'
}
