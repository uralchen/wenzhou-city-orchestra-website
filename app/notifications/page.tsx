import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

interface Notification {
  id: number
  title: string
  content: string
  department: string | null
  createdAt: Date
}

async function getNotifications(): Promise<Notification[]> {
  const notifications = await prisma.notification.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  })
  return notifications
}

export default async function NotificationsPage() {
  const notifications = await getNotifications()

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-ink">
        <div className="container-page py-16 sm:py-20">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brass">Notices</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-paper">通知公告</h1>
          <p className="mt-3 text-paper/65">温州城交交响乐团最新资讯</p>
        </div>
      </section>

      <div className="container-page section-y max-w-4xl">
        {notifications.length === 0 ? (
          <div className="border border-border bg-surface px-6 py-16 text-center">
            <p className="font-serif text-xl font-semibold text-ink">暂无通知</p>
            <p className="mt-2 text-sm text-muted">请稍后再来查看最新公告</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <article key={notification.id} className="border border-border bg-surface p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <h2 className="font-serif text-xl font-semibold text-ink">{notification.title}</h2>
                  <span className="shrink-0 text-xs uppercase tracking-wide text-muted">
                    {new Date(notification.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {notification.department && (
                  <p className="mt-2 text-xs text-muted">发布部门：{notification.department}</p>
                )}
                <p className="mt-4 text-sm leading-relaxed text-ink/80">{notification.content}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
