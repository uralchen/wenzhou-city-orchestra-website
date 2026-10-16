import MusicianCard from '@/components/MusicianCard'
import Link from 'next/link'
import { getContentMap, getPublicMusicians } from '@/lib/content/public'

export default async function MusiciansPage() {
  const contentMap = await getContentMap()
  const data = getPublicMusicians(contentMap)

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-ink">
        <div className="container-page py-20 sm:py-28">
          <p className="eyebrow text-brass">Musicians</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
            乐团成员
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-paper/70">
            认识温州城交交响乐团的演奏家们
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          {data.length === 0 ? (
            <div className="border border-dashed border-border py-16 text-center">
              <p className="text-ink">暂无公开成员信息</p>
              <p className="mt-2 text-sm text-muted">请稍后在内容管理中添加。</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {data.map((m) => (
                <Link key={m.id} href={`/musicians/${encodeURIComponent(m.id)}`} className="block">
                  <MusicianCard musician={m} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
