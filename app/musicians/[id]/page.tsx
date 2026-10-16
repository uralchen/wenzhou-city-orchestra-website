import Link from 'next/link'
import { notFound } from 'next/navigation'
import { findPublicMusician, getContentMap } from '@/lib/content/public'

export default async function MusicianDetail({ params }: { params: { id: string } }) {
  const contentMap = await getContentMap()
  const m = findPublicMusician(contentMap, decodeURIComponent(params.id))
  if (!m) return notFound()

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-ink">
        <div className="container-page py-12 sm:py-16">
          <Link href="/musicians" className="text-xs font-medium uppercase tracking-[0.16em] text-brass hover:text-paper">
            Musicians
          </Link>
          <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
            {m.name}
          </h1>
          <p className="mt-3 text-sm text-paper/65 sm:text-base">{m.role}</p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <div className="grid gap-10 md:grid-cols-3">
            <div className="md:col-span-1">
              <div className="aspect-[4/5] overflow-hidden border border-border bg-border/40">
                {m.photo ? (
                  <img src={m.photo} alt={m.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted">照片待更新</div>
                )}
              </div>
            </div>
            <div className="md:col-span-2">
              <p className="eyebrow">Biography</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">简介</h2>
              {m.bio ? (
                <p className="mt-6 text-base leading-relaxed text-ink/80">{m.bio}</p>
              ) : (
                <p className="mt-6 text-muted">暂无简介</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
