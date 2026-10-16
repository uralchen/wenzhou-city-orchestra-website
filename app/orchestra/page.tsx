import { Metadata } from 'next'
import Link from 'next/link'
import orchestraData from '../../data/orchestra.json'

export const metadata: Metadata = {
  title: '乐团介绍 - 温州城交交响乐团',
  description: '温州城交交响乐团官方介绍，成员信息，演出公告和合作单位',
}

interface OrchestraMember {
  name: string
  role: string
  bio: string
  photo: string
}

interface Concert {
  title: string
  date: string
  location: string
  program: string[]
}

interface OrchestraData {
  about: string
  members: OrchestraMember[]
  concerts: Concert[]
  partners: string[]
}

export default function OrchestraPage() {
  const orchestra: OrchestraData = orchestraData

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-ink">
        <div className="container-page py-16 sm:py-20">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brass">Orchestra</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
            温州城交交响乐团
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-paper/70 sm:text-lg">
            让交响乐在温州扎根，传承音乐文化，培养艺术人才
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page max-w-3xl">
          <p className="eyebrow">Overview</p>
          <h2 className="section-title mt-2 font-serif">乐团简介</h2>
          <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">{orchestra.about}</p>
        </div>
      </section>

      <section className="section-y border-t border-border bg-surface">
        <div className="container-page">
          <div className="mb-10 max-w-2xl">
            <p className="eyebrow">Members</p>
            <h2 className="section-title mt-2 font-serif">乐团成员</h2>
            <p className="body-muted mt-2">汇聚国内外优秀音乐家</p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {orchestra.members.map((member) => (
              <div key={member.name} className="overflow-hidden border border-border bg-paper">
                <div className="aspect-square bg-border/40">
                  <img
                    src={
                      member.photo.startsWith('/images/')
                        ? `https://placehold.co/400x400/263b50/ffffff?text=${encodeURIComponent(member.name)}`
                        : member.photo
                    }
                    alt={member.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-lg font-semibold text-ink">{member.name}</h3>
                    <span className="shrink-0 rounded-sm border border-border px-2 py-0.5 text-xs text-muted">
                      {member.role}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page">
          <div className="mb-10 max-w-2xl">
            <p className="eyebrow">Concerts</p>
            <h2 className="section-title mt-2 font-serif">演出公告</h2>
            <p className="body-muted mt-2">精彩演出，不容错过</p>
          </div>

          <div className="space-y-6">
            {orchestra.concerts.map((concert) => (
              <article key={concert.title} className="border border-border bg-paper p-6 sm:p-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-ink sm:text-2xl">
                      {concert.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted">
                      {new Date(concert.date).toLocaleDateString('zh-CN')}
                      <span className="mx-2 text-border">·</span>
                      {concert.location}
                    </p>
                  </div>
                  <span className="shrink-0 self-start rounded-sm border border-border px-2.5 py-1 text-xs text-muted">
                    即将演出
                  </span>
                </div>
                <div className="mt-6 border-t border-border pt-5">
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                    演出曲目
                  </p>
                  <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {concert.program.map((piece) => (
                      <li key={piece} className="text-sm text-ink">
                        {piece}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border bg-surface">
        <div className="container-page">
          <div className="mb-10 max-w-2xl">
            <p className="eyebrow">Partners</p>
            <h2 className="section-title mt-2 font-serif">合作单位</h2>
            <p className="body-muted mt-2">携手共建音乐教育生态</p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {orchestra.partners.map((partner) => (
              <div
                key={partner}
                className="flex min-h-[5rem] items-center justify-center border border-border bg-paper px-3 py-4 text-center text-sm font-medium text-ink"
              >
                {partner}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="container-page py-14">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div>
              <div className="font-serif text-3xl font-semibold text-ink">2015</div>
              <p className="mt-1 text-sm text-muted">成立年份</p>
            </div>
            <div>
              <div className="font-serif text-3xl font-semibold text-ink">
                {orchestra.members.length}
              </div>
              <p className="mt-1 text-sm text-muted">乐团成员</p>
            </div>
            <div>
              <div className="font-serif text-3xl font-semibold text-ink">
                {orchestra.concerts.length}
              </div>
              <p className="mt-1 text-sm text-muted">年度演出</p>
            </div>
            <div>
              <div className="font-serif text-3xl font-semibold text-ink">
                {orchestra.partners.length}
              </div>
              <p className="mt-1 text-sm text-muted">合作单位</p>
            </div>
          </div>
          <div className="mt-10">
            <Link href="/about" className="text-sm font-medium text-ink hover:text-brass">
              查看完整乐团介绍 →
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
