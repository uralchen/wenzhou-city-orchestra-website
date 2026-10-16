import Link from 'next/link'
import { Metadata } from 'next'
import { getPublicTeachers, splitTeacherTags } from '@/lib/academy/public-teachers'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: '教师团队 - 温城交乐队学院',
  description: '汇聚国内外优秀音乐教育家，为每一位学生提供专业的音乐指导',
}

export default async function AcademyTeachersPage() {
  const teachers = await getPublicTeachers()

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-navy">
        <div className="container-page py-16 sm:py-20">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brass">Faculty</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
            教师团队
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-paper/70 sm:text-lg">
            汇聚国内外优秀音乐教育家，为每一位学生提供专业的音乐指导
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          {teachers.length > 0 ? (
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
                        <h2 className="font-serif text-xl font-semibold text-ink group-hover:text-navy">
                          {teacher.name}
                        </h2>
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
                        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">
                          {teacher.bio}
                        </p>
                      )}
                      {tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-sm border border-border bg-paper px-2 py-0.5 text-xs text-muted"
                            >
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
          ) : (
            <div className="border border-border bg-surface px-8 py-16 text-center">
              <p className="font-serif text-xl font-semibold text-ink">暂无教师信息</p>
              <p className="body-muted mt-2">教师信息正在整理中，敬请期待</p>
            </div>
          )}
        </div>
      </section>

      {teachers.length > 0 && (
        <section className="border-t border-border bg-surface">
          <div className="container-page py-12">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              <div>
                <div className="font-serif text-3xl font-semibold text-navy">{teachers.length}</div>
                <p className="mt-1 text-sm text-muted">专业教师</p>
              </div>
              <div>
                <div className="font-serif text-3xl font-semibold text-navy">6+</div>
                <p className="mt-1 text-sm text-muted">专业乐器</p>
              </div>
              <div>
                <div className="font-serif text-3xl font-semibold text-navy">100%</div>
                <p className="mt-1 text-sm text-muted">专业认证</p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
