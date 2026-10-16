import AnnouncementCard, { AnnouncementProps } from '@/components/AnnouncementCard'

async function getPublicAnnouncements(): Promise<AnnouncementProps[]> {
  try {
    const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/notifications?category=public`, {
      cache: 'no-store'
    })
    if (!response.ok) return []
    const json = await response.json()
    return json.success ? json.data : json
  } catch (error) {
    console.error('Failed to fetch public announcements:', error)
    return []
  }
}

async function getStudentAnnouncements(): Promise<AnnouncementProps[]> {
  try {
    const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/notifications?category=student`, {
      cache: 'no-store'
    })
    if (!response.ok) return []
    const json = await response.json()
    return json.success ? json.data : json
  } catch (error) {
    console.error('Failed to fetch student announcements:', error)
    return []
  }
}

export default async function AnnouncementsPage() {
  const publicAnnouncements = await getPublicAnnouncements()
  const studentAnnouncements = await getStudentAnnouncements()

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-ink">
        <div className="container-page py-20 sm:py-28">
          <p className="eyebrow text-brass">Announcements</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
            公告中心
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-paper/70">
            温州城交交响乐团与学院的最新公告信息
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <div className="mb-10">
            <p className="eyebrow">Orchestra</p>
            <h2 className="section-title mt-2 font-serif">乐团演出公告</h2>
            <p className="body-muted mt-2">精彩演出，不容错过</p>
          </div>

          {publicAnnouncements.length === 0 ? (
            <div className="border border-dashed border-border py-16 text-center">
              <p className="text-ink">暂无演出公告</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {publicAnnouncements.map((announcement) => (
                <AnnouncementCard
                  key={announcement.id}
                  id={announcement.id}
                  title={announcement.title}
                  content={announcement.content}
                  date={announcement.createdAt}
                  createdAt={announcement.createdAt}
                  category={announcement.category}
                  department={announcement.department}
                  imageUrl={announcement.imageUrl}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section-y border-t border-border bg-surface">
        <div className="container-page">
          <div className="mb-10">
            <p className="eyebrow">Academy</p>
            <h2 className="section-title mt-2 font-serif">学院通知公告</h2>
            <p className="body-muted mt-2">学院动态，重要通知</p>
          </div>

          {studentAnnouncements.length === 0 ? (
            <div className="border border-dashed border-border py-16 text-center">
              <p className="text-ink">暂无学院通知</p>
            </div>
          ) : (
            <div className="space-y-4">
              {studentAnnouncements.map((announcement) => (
                <AnnouncementCard
                  key={announcement.id}
                  id={announcement.id}
                  title={announcement.title}
                  content={announcement.content}
                  date={announcement.createdAt}
                  createdAt={announcement.createdAt}
                  category={announcement.category}
                  department={announcement.department}
                  isRead={announcement.isRead}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
