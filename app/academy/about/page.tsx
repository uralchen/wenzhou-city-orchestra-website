import Link from 'next/link'
import { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'

export const metadata: Metadata = {
  title: '学院介绍 - 温城交乐队学院',
  description: '温城交乐队学院详细介绍，专业音乐教育，培养优秀音乐人才',
}

const FEATURES = [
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

const PHILOSOPHY = [
  {
    title: '因材施教',
    description:
      '根据每个学生的特点和需求，制定个性化的教学方案，充分发挥学生的潜能，培养独特的音乐风格。',
  },
  {
    title: '全面发展',
    description:
      '不仅注重专业技能的训练，更重视学生的综合素质培养，包括音乐理论、文化修养、团队合作等方面。',
  },
]

const COURSES = [
  { title: '专业课程', description: '主修、辅修专业课程' },
  { title: '理论课程', description: '音乐理论、音乐史等' },
  { title: '实践课程', description: '排练、演出、室内乐等' },
  { title: '通识课程', description: '文化修养、语言学习等' },
]

const STATS = [
  { value: '2015', label: '成立年份' },
  { value: '100+', label: '在校学生' },
  { value: '50+', label: '专业课程' },
  { value: '100%', label: '就业率' },
]

export default function AcademyAboutPage() {
  return (
    <div className="page-shell">
      <section className="border-b border-border bg-navy">
        <div className="container-page py-16 sm:py-20">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brass">About</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
            学院介绍
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-paper/70 sm:text-lg">
            温城交乐队学院，专业音乐教育，培养优秀音乐人才
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page max-w-3xl">
          <p className="eyebrow">Overview</p>
          <h2 className="section-title mt-2 font-serif">学院简介</h2>
          <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
            温城交乐队学院是温州城交交响乐团下属的专业音乐教育机构，致力于培养优秀的音乐人才，传承音乐文化，推动音乐教育事业的发展。学院汇聚了国内外优秀的音乐教育家，为学生提供专业的音乐指导和教育服务。
          </p>
        </div>
      </section>

      <section className="section-y border-t border-border bg-surface">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow">Approach</p>
            <h2 className="section-title mt-2 font-serif">学院特色</h2>
            <p className="body-muted mt-2">专业、创新、传承</p>
          </div>
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {FEATURES.map((item, index) => (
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

      <section className="section-y border-t border-border">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow">Philosophy</p>
            <h2 className="section-title mt-2 font-serif">教学理念</h2>
            <p className="body-muted mt-2">因材施教，全面发展</p>
          </div>
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            {PHILOSOPHY.map((item) => (
              <div key={item.title} className="border-l-2 border-navy/20 pl-6">
                <h3 className="font-serif text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border bg-surface">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow">Curriculum</p>
            <h2 className="section-title mt-2 font-serif">课程设置</h2>
            <p className="body-muted mt-2">系统化、专业化的课程体系</p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {COURSES.map((item, index) => (
              <div key={item.title} className="border border-border bg-paper p-5">
                <div className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-brass">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <h3 className="font-serif text-lg font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm text-muted">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="container-page py-14">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center md:text-left">
                <div className="font-serif text-3xl font-semibold text-navy">{stat.value}</div>
                <p className="mt-1 text-sm text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-navy py-16 sm:py-20">
        <div className="container-page max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brass">Apply</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-paper">加入我们</h2>
          <p className="mt-3 text-paper/65">开启您的音乐学习之旅</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/academy/apply"
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-brass px-6 py-3 text-sm font-medium text-ink hover:bg-brass-dark"
            >
              立即报名
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/academy/apply#admissions"
              className="inline-flex items-center justify-center rounded-sm border border-white/25 px-6 py-3 text-sm font-medium text-paper hover:bg-white/10"
            >
              阅读招生简章
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
