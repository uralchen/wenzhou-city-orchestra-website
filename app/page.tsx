import Link from 'next/link'
import { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import AnnouncementCard from '../components/AnnouncementCard'
import VideoCarousel from '../components/VideoCarousel'
import SubscriptionForm from '../components/SubscriptionForm'
import orchestraData from '../data/orchestra.json'
import { flattenActiveRecords, formatDisplayDate, getContentMap, getPublicConcerts } from '@/lib/content/public'

export const metadata: Metadata = {
  title: '温州城交交响乐团 - 让交响乐在温州扎根',
  description: '温州城交交响乐团官方网站，专业交响乐演出，温城交乐队学院音乐教育',
}

export default async function HomePage() {
  const orchestra = orchestraData
  const contentMap = await getContentMap()
  const recentConcerts = getPublicConcerts(contentMap).filter((item) => !item.isPast).slice(0, 3)
  const homepageAnnouncements = flattenActiveRecords(contentMap?.homepage?.announcements)

  const publicAnnouncements = homepageAnnouncements.map((announcement) => ({
    id: announcement.id,
    title: announcement.title,
    summary: announcement.summary || '',
    date: announcement.date,
    image: announcement.image,
    isActive: announcement.isActive,
  }))

  const features = contentMap?.homepage?.features || [
    {
      title: '专业教育',
      description: '汇聚国内外优秀音乐教育家，为每一位学生提供专业的音乐指导',
    },
    {
      title: '丰富演出',
      description: '定期举办各类音乐会，为学生提供丰富的舞台表演机会',
    },
    {
      title: '国际视野',
      description: '与国际知名音乐院校合作，培养具有国际视野的音乐人才',
    },
  ]

  const hasVideos = Boolean(contentMap?.homepage?.videos?.length)

  return (
    <div className="page-shell">
      {/* Hero — editorial, full-bleed media */}
      <section className="relative min-h-[88vh] overflow-hidden">
        {hasVideos ? (
          <div className="absolute inset-0">
            <VideoCarousel videos={contentMap!.homepage!.videos} className="h-full w-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/25" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-ink">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(166,138,91,0.22),_transparent_55%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(38,59,80,0.35),_transparent_50%)]" />
          </div>
        )}

        <div className="relative container-page flex min-h-[88vh] flex-col justify-end pb-16 pt-28 sm:pb-20 lg:pb-24">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.22em] text-brass">
            Wenzhou City Symphony Orchestra
          </p>
          <h1 className="max-w-3xl font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl lg:text-6xl">
            {contentMap?.homepage?.welcomeTitle || '温州城交交响乐团'}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-paper/75 sm:text-lg">
            {contentMap?.homepage?.introText || orchestra.about}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/concerts"
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-brass px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-brass-dark"
            >
              查看演出
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/academy"
              className="inline-flex items-center justify-center rounded-sm border border-white/25 bg-white/5 px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-white/10"
            >
              乐队学院
            </Link>
          </div>
        </div>
      </section>

      {publicAnnouncements.length > 0 && (
        <section className="section-y border-t border-border">
          <div className="container-page">
            <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Announcements</p>
                <h2 className="section-title mt-2">最新演出公告</h2>
                <p className="body-muted mt-2">精彩演出，不容错过</p>
              </div>
              <Link href="/concerts" className="inline-flex items-center gap-1 text-sm font-medium text-brass hover:text-brass-dark">
                查看全部
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {publicAnnouncements.map((a: any, index: number) => (
                <AnnouncementCard
                  key={a.id || index}
                  id={a.id || index}
                  title={a.title}
                  content={a.summary || ''}
                  date={a.date || ''}
                  createdAt={a.date || ''}
                  category="public"
                  department="艺术团"
                  imageUrl={a.image}
                  isRead={false}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {recentConcerts.length > 0 && (
        <section className="section-y border-t border-border bg-surface">
          <div className="container-page">
            <div className="mb-10">
              <p className="eyebrow">Upcoming</p>
              <h2 className="section-title mt-2">近期演出</h2>
              <p className="body-muted mt-2">走进音乐厅，聆听城交之声</p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {recentConcerts.map((concert) => (
                <Link
                  key={concert.id}
                  href={`/concerts/${concert.id}`}
                  className="group overflow-hidden border border-border bg-paper transition-colors hover:border-ink/20"
                >
                  <div className="aspect-[16/10] bg-border/40">
                    {concert.cover ? (
                      <img src={concert.cover} alt={concert.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-muted">演出封面</div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="text-xs uppercase tracking-wide text-muted">{formatDisplayDate(concert.date)}</div>
                    <h3 className="mt-2 font-serif text-lg font-semibold text-ink group-hover:text-navy">{concert.title}</h3>
                    <p className="mt-1 text-sm text-muted">{concert.venue}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section-y border-t border-border">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow">Institution</p>
            <h2 className="section-title mt-2">我们的特色</h2>
            <p className="body-muted mt-2">专业、创新、传承</p>
          </div>
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
            {features.map((feature: any, index: number) => (
              <div key={index} className="border-t border-border pt-6">
                <div className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-brass">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <h3 className="font-serif text-xl font-semibold text-ink">{feature.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-ink py-16 sm:py-20">
        <div className="container-page max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brass">Subscribe</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-paper">订阅演出信息</h2>
          <p className="mt-3 text-paper/65">第一时间获取最新演出信息和票务资讯</p>
          <div className="mx-auto mt-8 max-w-md">
            <SubscriptionForm />
          </div>
        </div>
      </section>
    </div>
  )
}
