import { createHmac } from 'crypto'
import { subscriptionRepository } from '@/lib/repositories/subscription.repository'
import { sendMail } from '@/lib/email/send'
import { ServiceError } from '@/lib/services/errors'

function siteUrl() {
  return (process.env.NEXTAUTH_URL || 'http://localhost:3000').replace(/\/$/, '')
}

function unsubscribeToken(email: string) {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) {
    throw ServiceError.internal('服务器未配置 NEXTAUTH_SECRET')
  }
  return createHmac('sha256', secret).update(`unsubscribe:${email}`).digest('hex')
}

function unsubscribeUrl(email: string) {
  const token = unsubscribeToken(email)
  return `${siteUrl()}/unsubscribe?email=${encodeURIComponent(email)}&token=${token}`
}

export const subscriptionService = {
  async subscribe(email: string) {
    const existing = await subscriptionRepository.findByEmail(email)

    if (existing?.status === 'active') {
      throw ServiceError.conflict('该邮箱已经订阅过了')
    }

    if (existing) {
      await subscriptionRepository.reactivate(email)
    } else {
      try {
        await subscriptionRepository.create(email)
      } catch (error: unknown) {
        const prismaError = error as { code?: string }
        if (prismaError.code === 'P2002') {
          throw ServiceError.conflict('该邮箱已经订阅过了')
        }
        throw error
      }
    }

    const unsub = unsubscribeUrl(email)
    await sendMail({
      to: email,
      subject: '您已订阅温州城交交响乐团演出资讯',
      html: `
        <p>您好，</p>
        <p>您已成功订阅温州城交交响乐团的演出与票务资讯。</p>
        <p>如需取消订阅，请点击：<a href="${unsub}">${unsub}</a></p>
      `,
    })

    return {
      message: '订阅成功！',
      email,
    }
  },

  async unsubscribe(email: string, token: string) {
    const expected = unsubscribeToken(email)
    if (!token || token !== expected) {
      throw ServiceError.validation('退订链接无效或已过期', 400)
    }

    const existing = await subscriptionRepository.findByEmail(email)
    if (!existing) {
      throw ServiceError.notFound('未找到该订阅邮箱')
    }

    await subscriptionRepository.unsubscribe(email)
    return { message: '已取消订阅', email }
  },
}
