import Link from 'next/link'
import { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import AnnouncementCard, { AnnouncementProps } from '../../components/AnnouncementCard'
import { getContentMap } from '@/lib/content/public'
import { getPublicTeachers, splitTeacherTags } from '@/lib/academy/public-teachers'
import AcademyHeroActions from '@/components/academy/AcademyHeroActions'
import AdmissionsProspectus from '@/components/academy/AdmissionsProspectus'

export const metadata: Metadata = {
  title: '温城交乐队学院 - 专业音乐教育',
  description: '温城交乐队学院，专业音乐教育，培养优秀音乐人才',
}

async function getStudentAnnouncements(): Promise<AnnouncementProps[]> {
  try {
    const response = await fetch(
      `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/notifications?category=student&limit=3`,
      { cache: 'no-store' }
    )
    if (!response.ok) return []
    const json = await response.json()
    return json.success ? json.data : json
  } catch (error) {
    console.error('Failed to fetch student announcements:', error)
    return []
  }
}

export default async function AcademyPage() {
  const teachers = await getPublicTeachers(3)
  const studentAnnouncements = await getStudentAnnouncements()
  const contentMap = await getContentMap()

  return (
    <div className="page-shell">
      <section className="relative min-h-[82vh] overflow-hidden">
        {contentMap?.academy?.backgroundImage ? (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${contentMap.academy.backgroundImage})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/70 to-navy/40" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-navy">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(166,138,91,0.2),_transparent_55%)]" />
          </div>
        )}

        <div className="relative container-page flex min-h-[82vh] flex-col justify-end pb-16 pt-28 sm:pb-20">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-brass">
            Orchestra Academy
          </p>
          <h1 className="max-w-3xl font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl lg:text-6xl">
            温城交乐队学院
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-paper/75 sm:text-lg">
            {contentMap?.academy?.introText || '专业音乐教育，培养优秀音乐人才，传承音乐文化'}
          </p>
          <div className="mt-8">
            <AcademyHeroActions />
          </div>
        </div>
      </section>

      {studentAnnouncements.length > 0 && (
        <section className="section-y border-t border-border">
          <div className="container-page">
            <div className="mb-10">
              <p className="eyebrow">Notices</p>
              <h2 className="section-title mt-2">学院通知公告</h2>
              <p className="body-muted mt-2">重要通知，请及时查看</p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {studentAnnouncements.map((announcement) => (
                <AnnouncementCard key={announcement.id} {...announcement} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section-y border-t border-border bg-surface">
        <div className="container-page">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Faculty</p>
              <h2 className="section-title mt-2">教师团队</h2>
              <p className="body-muted mt-2">汇聚国内外优秀音乐教育家</p>
            </div>
            <Link
              href="/academy/teachers"
              className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:text-navy-soft"
            >
              查看全部教师
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {teachers.map((teacher) => {
              const tags = splitTeacherTags(teacher.tags)
              return (
                <Link
                  key={teacher.id}
                  href={`/academy/teachers/${teacher.id}`}
                  className="group overflow-hidden border border-border bg-paper transition-colors hover:border-navy/25"
                >
                  <div className="aspect-[4/3] bg-border/40">
                    {teacher.photo ? (
                      <img
                        src={teacher.photo}
                        alt={teacher.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-navy/5 font-serif text-3xl text-navy/40">
                        {teacher.name.slice(0, 1)}
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif text-xl font-semibold text-ink group-hover:text-navy">
                        {teacher.name}
                      </h3>
                      {teacher.title && (
                        <span className="shrink-0 rounded-sm border border-border px-2 py-0.5 text-xs text-muted">
                          {teacher.title}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-muted">
                      {teacher.instrument || '音乐教育'}
                      {teacher.department ? ` · ${teacher.department}` : ''}
                    </p>
                    {teacher.bio && (
                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{teacher.bio}</p>
                    )}
                    {tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {tags.map((tag) => (
                          <span key={tag} className="rounded-sm bg-paper px-2 py-0.5 text-xs text-muted border border-border">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow">Approach</p>
            <h2 className="section-title mt-2">学院特色</h2>
            <p className="body-muted mt-2">专业、创新、传承</p>
          </div>
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {[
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
            ].map((item, index) => (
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

      <section className="section-y border-t border-border bg-surface">
        <div className="container-page max-w-3xl">
          <div className="mb-8 text-center sm:text-left">
            <p className="eyebrow">Admissions</p>
            <h2 className="section-title mt-2">2026 学年招生</h2>
            <p className="body-muted mt-2">先了解培养体系与招生说明，再提交报名申请。</p>
          </div>
          <AdmissionsProspectus compact />
        </div>
      </section>

      <section className="border-t border-border bg-navy py-16 sm:py-20">
        <div className="container-page max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brass">Apply</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-paper">加入我们</h2>
          <p className="mt-3 text-paper/65">开启您的音乐学习之旅，成为优秀的音乐人才</p>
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
