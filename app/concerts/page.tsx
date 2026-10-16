import { Metadata } from 'next'
import Link from 'next/link'
import { formatDisplayDate, getContentMap, getPublicConcerts } from '@/lib/content/public'

export const metadata: Metadata = {
  title: '演出公告 - 温州城交交响乐团',
  description: '温州城交交响乐团最新演出信息，精彩演出不容错过'
}

function ConcertCard({
  concert,
  badge,
}: {
  concert: {
    id: string
    title: string
    date: string
    venue?: string
    cover?: string
    description?: string
  }
  badge: string
}) {
  return (
    <Link
      href={`/concerts/${encodeURIComponent(concert.id)}`}
      className="group overflow-hidden border border-border bg-paper transition-colors hover:border-ink/20"
    >
      <div className="relative aspect-[16/10] bg-border/40">
        {concert.cover ? (
          <img
            src={concert.cover}
            alt={concert.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">演出封面</div>
        )}
        <div className="absolute bottom-3 left-3">
          <span className="bg-ink/85 px-2.5 py-1 text-xs font-medium tracking-wide text-paper">
            {badge}
          </span>
        </div>
      </div>
      <div className="p-5">
        <div className="text-xs uppercase tracking-wide text-muted">
          {formatDisplayDate(concert.date)}
          {concert.venue ? ` · ${concert.venue}` : ''}
        </div>
        <h3 className="mt-2 font-serif text-xl font-semibold text-ink group-hover:text-navy">
          {concert.title}
        </h3>
        {concert.description ? (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{concert.description}</p>
        ) : null}
      </div>
    </Link>
  )
}

export default async function ConcertsPage() {
  const contentMap = await getContentMap()
  const concerts = getPublicConcerts(contentMap)
  const currentSeason = concerts.filter((item) => !item.isPast)
  const past = concerts.filter((item) => item.isPast)
  const heroImage = contentMap?.concerts?.heroImage || contentMap?.concerts?.poster

  return (
    <div className="page-shell">
      <section className="relative min-h-[42vh] overflow-hidden sm:min-h-[50vh]">
        {heroImage ? (
          <div className="absolute inset-0">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${heroImage})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/25" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-ink">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(166,138,91,0.18),_transparent_55%)]" />
          </div>
        )}
        <div className="relative container-page flex min-h-[42vh] flex-col justify-end pb-12 pt-24 sm:min-h-[50vh] sm:pb-16">
          <p className="eyebrow text-brass">Concerts</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
            {contentMap?.concerts?.title || '演出公告'}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-paper/70">
            {contentMap?.concerts?.description || '精彩演出，不容错过'}
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <div className="mb-10">
            <p className="eyebrow">Current Season</p>
            <h2 className="section-title mt-2 font-serif">本音乐季</h2>
          </div>
          {currentSeason.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {currentSeason.map((concert) => (
                <ConcertCard key={concert.id} concert={concert} badge="本季演出" />
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-border py-16 text-center">
              <p className="text-ink">暂无本季演出信息</p>
              <p className="mt-2 text-sm text-muted">请关注我们的最新动态</p>
            </div>
          )}
        </div>
      </section>

      <section className="section-y border-t border-border bg-surface">
        <div className="container-page">
          <div className="mb-10">
            <p className="eyebrow">Archive</p>
            <h2 className="section-title mt-2 font-serif">往期音乐会</h2>
          </div>
          {past.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {past.map((concert) => (
                <ConcertCard key={concert.id} concert={concert} badge="往期演出" />
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-border py-16 text-center">
              <p className="text-ink">暂无往期演出信息</p>
              <p className="mt-2 text-sm text-muted">期待更多精彩演出</p>
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-border">
        <div className="container-page py-14">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {[
              { label: '总演出场次', value: currentSeason.length + past.length },
              { label: '本季演出', value: currentSeason.length },
              { label: '往期演出', value: past.length },
            ].map((stat, index) => (
              <div key={stat.label} className="border-t border-border pt-5">
                <div className="text-xs font-medium uppercase tracking-[0.16em] text-brass">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <div className="mt-3 font-serif text-3xl font-semibold text-ink">{stat.value}</div>
                <p className="mt-1 text-sm text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
