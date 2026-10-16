import Link from 'next/link'
import { notFound } from 'next/navigation'
import { findPublicConcert, formatDisplayDate, getContentMap } from '@/lib/content/public'

export default async function EventDetail({ params }: { params: { id: string } }) {
  const contentMap = await getContentMap()
  const event = findPublicConcert(contentMap, decodeURIComponent(params.id))
  if (!event) return notFound()

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-ink">
        <div className="container-page py-16 sm:py-20">
          <Link href="/concerts" className="text-xs font-medium uppercase tracking-[0.16em] text-brass hover:text-paper">
            Concerts
          </Link>
          <h1 className="mt-4 max-w-3xl font-serif text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
            {event.title}
          </h1>
          <p className="mt-4 text-sm text-paper/65 sm:text-base">
            {formatDisplayDate(event.date)} · {event.venue}
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="aspect-video overflow-hidden border border-border bg-border/40">
                {event.cover ? (
                  <img src={event.cover} alt={event.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted">演出封面</div>
                )}
              </div>
              {event.description ? (
                <div className="mt-8 max-w-none">
                  <p className="eyebrow">Program Note</p>
                  <p className="mt-4 text-base leading-relaxed text-ink/80">{event.description}</p>
                </div>
              ) : null}
            </div>

            <aside className="lg:col-span-1">
              <div className="border border-border bg-surface p-6">
                <p className="eyebrow">Details</p>
                <h2 className="mt-2 font-serif text-xl font-semibold text-ink">演出信息</h2>
                <dl className="mt-6 space-y-4 border-t border-border pt-5 text-sm">
                  <div>
                    <dt className="text-muted">时间</dt>
                    <dd className="mt-1 text-ink">{formatDisplayDate(event.date)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">地点</dt>
                    <dd className="mt-1 text-ink">{event.venue}</dd>
                  </div>
                </dl>
                {event.program?.length ? (
                  <div className="mt-6 border-t border-border pt-5">
                    <h3 className="font-serif text-base font-semibold text-ink">曲目单</h3>
                    <ul className="mt-3 space-y-2 text-sm text-muted">
                      {event.program.map((p) => (
                        <li key={p} className="border-l-2 border-brass/40 pl-3">
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <Link href="/contact" className="btn-primary mt-6 w-full">
                  咨询/购票
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  )
}
