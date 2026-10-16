import { Metadata } from 'next'
import Link from 'next/link'
import orchestraData from '../../data/orchestra.json'
import { getContentMap } from '@/lib/content/public'

export const metadata: Metadata = {
  title: '乐团介绍 - 温州城交交响乐团',
  description: '温州城交交响乐团详细介绍，成员信息，发展历程'
}

export default async function AboutPage() {
  const orchestra = orchestraData
  const contentMap = await getContentMap()

  const roleGroups = [
    { key: 'director', title: '乐团艺术总监' },
    { key: 'conductor', title: '常任指挥' },
    { key: 'principals', title: '各声部首席' },
  ] as const

  const coreCount =
    (contentMap?.about?.roles?.director?.length || 0) +
    (contentMap?.about?.roles?.conductor?.length || 0) +
    (contentMap?.about?.roles?.principals?.length || 0)

  const stats = [
    { label: '成立年份', value: '2015' },
    { label: '核心团队成员', value: String(coreCount) },
    { label: '年度演出', value: String(orchestra.concerts.length) },
    { label: '合作单位', value: String(orchestra.partners.length) },
  ]

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-ink">
        <div className="container-page py-20 sm:py-28">
          <p className="eyebrow text-brass">About</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
            {contentMap?.about?.title || '乐团介绍'}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-paper/70 sm:text-lg">
            {contentMap?.about?.description || '温州城交交响乐团，让交响乐在温州扎根'}
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <div className="max-w-3xl">
            <p className="eyebrow">Overview</p>
            <h2 className="section-title mt-2 font-serif">乐团简介</h2>
            <p className="mt-6 text-base leading-relaxed text-ink/80 sm:text-lg">
              {contentMap?.about?.about || orchestra.about}
            </p>
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border bg-surface">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow">Leadership</p>
            <h2 className="section-title mt-2 font-serif">乐团核心团队</h2>
            <p className="body-muted mt-2">乐团艺术总监、常任指挥、各声部首席</p>
          </div>

          {contentMap?.about?.roles ? (
            <div className="space-y-16">
              {roleGroups.map((grp) => {
                const groupData = contentMap.about.roles[grp.key] || []
                const activeMembers = groupData.filter((p: any) => p.isActive !== false)
                if (activeMembers.length === 0) return null

                return (
                  <div key={grp.key}>
                    <h3 className="mb-8 border-b border-border pb-3 font-serif text-xl font-semibold text-ink">
                      {grp.title}
                    </h3>
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                      {activeMembers.map((person: any, idx: number) => {
                        const imageSrc =
                          person.photo && person.photo.trim() !== ''
                            ? person.photo
                            : 'https://placehold.co/400x400/202321/F5F3EE?text=' + encodeURIComponent(person.name)

                        return (
                          <article key={person.id || idx} className="group border border-border bg-paper">
                            <div className="relative aspect-square overflow-hidden bg-border/40">
                              <img
                                src={imageSrc}
                                alt={person.name}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                style={{ objectPosition: person.photoPosition || 'center center' }}
                                loading="lazy"
                              />
                            </div>
                            <div className="border-t border-border p-5">
                              <p className="text-xs uppercase tracking-[0.14em] text-brass">{person.title}</p>
                              <h4 className="mt-2 font-serif text-xl font-semibold text-ink">{person.name}</h4>
                              <p className="mt-1 text-sm text-muted">
                                {person.title}
                                {person.section ? ` · ${person.section}` : ''}
                              </p>
                              {person.bio ? (
                                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{person.bio}</p>
                              ) : null}
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="border border-dashed border-border py-16 text-center">
              <p className="text-ink">暂无核心团队成员信息</p>
              <p className="mt-2 text-sm text-muted">请在内容管理中心添加角色分组信息</p>
            </div>
          )}
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow">Partners</p>
            <h2 className="section-title mt-2 font-serif">合作单位</h2>
            <p className="body-muted mt-2">携手共建音乐教育生态</p>
          </div>
          <div className="grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-3 lg:grid-cols-6">
            {orchestra.partners.map((partner, index) => (
              <div key={index} className="flex items-center justify-center bg-paper px-4 py-8 text-center">
                <p className="text-sm font-medium text-ink">{partner}</p>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/partners" className="text-sm font-medium text-brass hover:text-brass-dark">
              查看全部合作单位
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface">
        <div className="container-page py-14">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-10">
            {stats.map((stat, index) => (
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
