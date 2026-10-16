import Link from 'next/link'
import { Metadata } from 'next'
import { prisma } from '@/lib/db/prisma'

export const metadata: Metadata = {
  title: '教师团队 - 温州城交交响乐团',
  description: '温州城交交响乐团专业教师团队，汇聚国内外优秀音乐教育家',
}

interface Teacher {
  id: number
  teacherId: string
  name: string
  title?: string
  department?: string
  instrument?: string
  bio?: string
  photo?: string
  showOnSite: boolean
  tags?: string
}

async function getTeachers(): Promise<Teacher[]> {
  try {
    const teachers = await prisma.teacher.findMany({
      where: { showOnSite: true },
      orderBy: { name: 'asc' },
    })
    return teachers.map((t) => ({
      id: t.id,
      teacherId: t.teacherId,
      name: t.name,
      title: t.title ?? undefined,
      department: t.department ?? undefined,
      instrument: t.instrument ?? undefined,
      bio: t.bio ?? undefined,
      photo: t.photo ?? undefined,
      showOnSite: t.showOnSite,
      tags: t.tags ?? undefined,
    }))
  } catch (error) {
    console.error('Error fetching teachers:', error)
    return []
  }
}

export default async function TeachersPage() {
  const teachers = await getTeachers()

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-ink">
        <div className="container-page py-16 sm:py-20">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brass">Faculty</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-paper">教师团队</h1>
          <p className="mt-3 max-w-2xl text-paper/65">
            汇聚国内外优秀音乐教育家，为每一位学生提供专业的音乐指导
          </p>
          <p className="mt-4 text-sm text-paper/50">
            学院师资主页请访问{' '}
            <Link href="/academy/teachers" className="text-brass hover:text-paper">
              /academy/teachers
            </Link>
          </p>
        </div>
      </section>

      <div className="container-page section-y">
        {teachers.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {teachers.map((teacher) => (
              <article key={teacher.id} className="overflow-hidden border border-border bg-surface">
                <div className="aspect-[4/3] bg-border/40">
                  {teacher.photo && !teacher.photo.startsWith('/images/') ? (
                    <img src={teacher.photo} alt={teacher.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center font-serif text-3xl text-navy/30">
                      {teacher.name.slice(0, 1)}
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-xl font-semibold text-ink">{teacher.name}</h3>
                    {teacher.title && (
                      <span className="shrink-0 rounded-sm border border-border px-2 py-0.5 text-xs text-muted">
                        {teacher.title}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    {teacher.instrument || '音乐'}
                    {teacher.department ? ` · ${teacher.department}` : ''}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {teacher.bio || '专业音乐教师，致力于音乐教育事业'}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-border bg-surface px-6 py-16 text-center">
            <h3 className="font-serif text-2xl font-semibold text-ink">暂无教师信息</h3>
            <p className="mt-2 text-sm text-muted">教师信息正在整理中，敬请期待</p>
          </div>
        )}
      </div>
    </div>
  )
}
