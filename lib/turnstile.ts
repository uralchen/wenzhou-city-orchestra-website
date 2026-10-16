import { ServiceError } from '@/lib/services/errors'

type TurnstileVerifyResponse = {
  success: boolean
  'error-codes'?: string[]
}

export async function verifyTurnstile(token: string | undefined, remoteIp?: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true

  if (!token) {
    throw ServiceError.validation('请完成人机验证', 422)
  }

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret,
      response: token,
      remoteip: remoteIp,
    }),
  })

  const data = (await res.json()) as TurnstileVerifyResponse
  if (!data.success) {
    throw ServiceError.validation('人机验证失败，请重试', 422)
  }

  return true
}
