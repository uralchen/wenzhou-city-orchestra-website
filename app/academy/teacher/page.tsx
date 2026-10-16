import { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, ClipboardList, Users, CalendarDays, ArrowLeft } from 'lucide-react'

export const metadata: Metadata = { title: '教师中心 - 温城交乐队学院' }

async function fetchJSON(path: string) {
  const base = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  const res = await fetch(`${base}${path}`, { cache: 'no-store' })
  if (!res.ok) return null
  const json = await res.json()
  return json.success ? json.data : json
}

const navLinks = [
  {
    href: '/academy/teacher/course',
    title: '课程管理',
    description: '管理授课课程',
    icon: BookOpen,
  },
  {
    href: '/academy/teacher/grades',
    title: '学生成绩',
    description: '录入与管理成绩',
    icon: ClipboardList,
  },
  {
    href: '/academy/teacher/students',
    title: '学生管理',
    description: '查看学生信息',
    icon: Users,
  },
  {
    href: '/academy/teacher/schedule',
    title: '教师课表',
    description: '查看课程安排',
    icon: CalendarDays,
  },
]

export default async function TeacherCenterPage() {
  const teacherInfo = await fetchJSON('/api/teacher/info') as any
  const recentActivities = await fetchJSON('/api/teacher/activities') as any

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="eyebrow">Teacher</p>
          <h1 className="section-title mt-2 font-serif">教师工作台</h1>
        </div>

        {/* 教师信息卡片 */}
        <div className="portal-panel mb-8 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-border text-navy">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-semibold text-ink">
                {teacherInfo?.name || '教师姓名'}
              </h2>
              <p className="mt-1 text-sm text-muted">工号: {teacherInfo?.teacherId || 'T001'}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {teacherInfo?.tags?.map((tag: string, index: number) => (
                  <span
                    key={index}
                    className="status-pill border border-border bg-paper text-muted"
                  >
                    {tag}
                  </span>
                )) || (
                  <>
                    <span className="status-pill border border-border bg-paper text-muted">
                      专业课老师
                    </span>
                    <span className="status-pill border border-border bg-paper text-muted">
                      理论课老师
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 最近活动 */}
        <div className="portal-panel mb-8 p-6">
          <p className="eyebrow">Activity</p>
          <h3 className="mt-2 font-serif text-xl font-semibold text-ink">最近活动</h3>
          <div className="mt-6 space-y-3">
            {(recentActivities || [
              { action: '上传成绩', course: '小提琴主修', time: '2小时前', type: 'grade' },
              { action: '调整课表', course: '乐团排练', time: '昨天', type: 'schedule' },
              { action: '学生点评', course: '曲式分析', time: '3天前', type: 'comment' }
            ]).map((activity: any, index: number) => (
              <div key={index} className="flex items-center gap-3 border border-border bg-paper px-4 py-3">
                <div className="h-2 w-2 shrink-0 bg-navy" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{activity.action}</p>
                  <p className="text-xs text-muted">{activity.course} · {activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 导航按钮 */}
        <div className="mb-8 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          {navLinks.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-start gap-3 border border-border bg-surface p-5 transition-colors hover:border-navy/25"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-border text-muted transition-colors group-hover:border-navy/30 group-hover:text-navy">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium text-ink group-hover:text-navy">{item.title}</h3>
                  <p className="mt-0.5 text-sm text-muted">{item.description}</p>
                </div>
              </Link>
            )
          })}
        </div>

        <div className="text-center">
          <Link
            href="/academy"
            className="btn-outline inline-flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回学院主页</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
