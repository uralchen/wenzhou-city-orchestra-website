import { Metadata } from 'next'
import Link from 'next/link'
import orchestraData from '../../data/orchestra.json'
import { getContentMap } from '@/lib/content/public'

export const metadata: Metadata = {
  title: '合作单位 - 温州城交交响乐团',
  description: '温州城交交响乐团合作伙伴，携手共建音乐教育生态'
}

export default async function PartnersPage() {
  const orchestra = orchestraData
  const contentMap = await getContentMap()

  const partners = (
    contentMap?.partners?.partnerList ||
    orchestra.partners.map((name: string) => ({
      name,
      description: '长期合作伙伴，共同推动音乐教育发展',
    }))
  ).filter((partner: any) => partner.isActive !== false)

  const advantages = [
    {
      title: '专业团队',
      description: '汇聚国内外优秀音乐教育家，为合作伙伴提供专业的音乐指导和支持',
    },
    {
      title: '丰富资源',
      description: '拥有丰富的演出资源和教学经验，为合作提供全方位的支持',
    },
    {
      title: '国际视野',
      description: '与国际知名音乐院校合作，为合作伙伴提供国际化的音乐教育理念',
    },
  ]

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-ink">
        <div className="container-page py-20 sm:py-28">
          <p className="eyebrow text-brass">Partners</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
            {contentMap?.partners?.title || '合作单位'}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-paper/70 sm:text-lg">
            {contentMap?.partners?.description || '携手共建音乐教育生态，共同推动音乐文化发展'}
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <div className="max-w-3xl">
            <p className="eyebrow">Philosophy</p>
            <h2 className="section-title mt-2 font-serif">合作理念</h2>
            <p className="mt-6 text-base leading-relaxed text-ink/80 sm:text-lg">
              温州城交交响乐团致力于与各大院校、文化机构建立长期稳定的合作关系，
              通过资源共享、人才交流、项目合作等方式，共同推动音乐教育事业的发展，
              为培养更多优秀的音乐人才贡献力量。
            </p>
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border bg-surface">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow">Network</p>
            <h2 className="section-title mt-2 font-serif">合作伙伴</h2>
            <p className="body-muted mt-2">感谢所有合作伙伴的支持与信任</p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {partners.map((partner: any, index: number) => (
              <article
                key={partner.id || index}
                className="border border-border bg-paper p-6 transition-colors hover:border-ink/20"
              >
                {partner.logo ? (
                  <div className="mb-5 h-14 w-14 overflow-hidden border border-border bg-surface">
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      className="h-full w-full object-contain p-1"
                    />
                  </div>
                ) : (
                  <div className="mb-5 text-xs font-medium uppercase tracking-[0.16em] text-brass">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                )}
                <h3 className="font-serif text-xl font-semibold text-ink">
                  {partner.website ? (
                    <a
                      href={partner.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-navy"
                    >
                      {partner.name}
                    </a>
                  ) : (
                    partner.name
                  )}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {partner.description || '长期合作伙伴，共同推动音乐教育发展'}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow">Why Partner</p>
            <h2 className="section-title mt-2 font-serif">合作优势</h2>
            <p className="body-muted mt-2">为什么选择与我们合作</p>
          </div>
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
            {advantages.map((item, index) => (
              <div key={item.title} className="border-t border-border pt-6">
                <div className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-brass">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <h3 className="font-serif text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-ink py-16 sm:py-20">
        <div className="container-page max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brass">Collaborate</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-paper">合作洽谈</h2>
          <p className="mt-3 text-paper/65">
            欢迎有意向的机构与我们联系，共同推动音乐教育事业的发展
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-sm bg-brass px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-brass-dark"
            >
              联系我们
            </Link>
            <Link
              href="/academy"
              className="inline-flex items-center justify-center rounded-sm border border-white/25 bg-white/5 px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-white/10"
            >
              了解更多
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
