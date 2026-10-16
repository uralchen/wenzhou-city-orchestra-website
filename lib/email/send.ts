type SendMailOptions = {
  to: string | string[]
  subject: string
  html: string
  replyTo?: string
}

export async function sendMail(options: SendMailOptions) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.warn('[email] RESEND_API_KEY 未配置，跳过发信')
    return { sent: false as const, skipped: true as const }
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || 'onboarding@resend.dev',
      to: Array.isArray(options.to) ? options.to : [options.to],
      ...(options.replyTo ? { reply_to: options.replyTo } : {}),
      subject: options.subject,
      html: options.html,
    }),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    console.error('[email] 发送失败', res.status, text)
    return { sent: false as const, skipped: false as const, error: text }
  }

  return { sent: true as const, skipped: false as const }
}
