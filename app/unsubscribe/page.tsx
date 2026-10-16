import { Metadata } from 'next'
import { subscriptionService } from '@/lib/services/subscription.service'
import { ServiceError } from '@/lib/services/errors'

export const metadata: Metadata = {
  title: '取消订阅 - 温州城交交响乐团',
}

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: { email?: string; token?: string }
}) {
  const email = searchParams.email?.toLowerCase().trim()
  const token = searchParams.token

  let message = '退订链接无效，请检查邮件中的完整链接。'
  let ok = false

  if (email && token) {
    try {
      await subscriptionService.unsubscribe(email, token)
      ok = true
      message = `已取消订阅：${email}`
    } catch (error) {
      if (error instanceof ServiceError) {
        message = error.message
      }
    }
  }

  return (
    <div className="page-shell">
      <div className="container-page max-w-xl py-24 text-center">
        <p className="eyebrow">Subscription</p>
        <h1 className="mt-3 font-serif text-3xl font-semibold text-ink">
          {ok ? '已取消订阅' : '无法完成退订'}
        </h1>
        <p className="mt-4 text-muted">{message}</p>
      </div>
    </div>
  )
}
