import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft } from 'lucide-react'
import { getPublicTeacher, splitTeacherTags } from '@/lib/academy/public-teachers'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: { id: string }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const teacher = await getPublicTeacher(decodeURIComponent(params.id))
  if (!teacher) {
    return { title: '教师介绍 - 温城交乐队学院' }
  }
  return {
    title: `${teacher.name} - 教师介绍 - 温城交乐队学院`,
    description:
      teacher.bio || `${teacher.name}，${teacher.title || '教师'}，${teacher.instrument || '音乐教育'}`,
  }
}

export default async function AcademyTeacherDetailPage({ params }: PageProps) {
  const teacher = await getPublicTeacher(decodeURIComponent(params.id))
  if (!teacher) return notFound()

  const tags = splitTeacherTags(teacher.tags)

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-navy">
        <div className="container-page py-10 sm:py-12">
          <Link
            href="/academy/teachers"
            className="inline-flex items-center gap-1.5 text-sm text-paper/70 transition-colors hover:text-paper"
          >
            <ArrowLeft className="h-4 w-4" />
            返回教师团队
          </Link>
          <div className="mt-6 flex flex-wrap items-end gap-3">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
              {teacher.name}
            </h1>
            {teacher.title && (
              <span className="mb-1 rounded-sm border border-white/20 px-2.5 py-0.5 text-xs text-paper/80">
                {teacher.title}
              </span>
            )}
          </div>
          <p className="mt-3 text-sm text-paper/65 sm:text-base">
            {teacher.instrument || '音乐教育'}
            {teacher.department ? ` · ${teacher.department}` : ''}
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-5 lg:gap-14">
            <div className="lg:col-span-2">
              <div className="aspect-[4/5] overflow-hidden border border-border bg-border/40">
                {teacher.photo ? (
                  <img
                    src={teacher.photo}
                    alt={teacher.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-navy/5 font-serif text-5xl text-navy/40">
                    {teacher.name.slice(0, 1)}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-3">
              <div className="space-y-2 text-sm text-muted">
                <p>
                  <span className="text-ink">专业：</span>
                  {teacher.instrument || '音乐教育'}
                </p>
                {teacher.department && (
                  <p>
                    <span className="text-ink">部门：</span>
                    {teacher.department}
                  </p>
                )}
              </div>

              {tags.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-sm border border-border px-2.5 py-0.5 text-xs text-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-10 border-t border-border pt-8">
                <p className="eyebrow">Biography</p>
                <h2 className="section-title mt-2 font-serif text-2xl">个人介绍</h2>
                {teacher.bio ? (
                  <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-muted">
                    {teacher.bio}
                  </p>
                ) : (
                  <p className="mt-4 text-muted">教师介绍正在完善中。</p>
                )}
              </div>

              {teacher.courses.length > 0 && (
                <div className="mt-10 border-t border-border pt-8">
                  <p className="eyebrow">Courses</p>
                  <h2 className="section-title mt-2 font-serif text-2xl">授课课程</h2>
                  <ul className="mt-4 space-y-3">
                    {teacher.courses.map((course) => (
                      <li
                        key={course.id}
                        className="flex items-baseline justify-between gap-4 border-b border-border pb-3 text-sm last:border-0"
                      >
                        <span className="font-medium text-ink">{course.name}</span>
                        {course.category && (
                          <span className="shrink-0 text-muted">{course.category}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
