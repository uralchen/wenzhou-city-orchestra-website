'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { BookOpen, CalendarDays, ClipboardList, Bell } from 'lucide-react'

const QUICK_LINKS = [
  {
    href: '/academy/student/my-courses',
    title: '我的课程',
    description: '查看已选课程与学习安排',
    icon: BookOpen,
  },
  {
    href: '/academy/student/grades',
    title: '成绩查询',
    description: '查看考试成绩与成绩单',
    icon: ClipboardList,
  },
  {
    href: '/academy/student/timetable',
    title: '我的课表',
    description: '查看本周课程时间安排',
    icon: CalendarDays,
  },
  {
    href: '/announcements',
    title: '通知公告',
    description: '查看学院与乐团最新通知',
    icon: Bell,
  },
]

export default function AcademyStudentPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/academy/login')
    } else if (status === 'authenticated' && session?.user?.role !== 'student') {
      router.push('/academy/login')
    }
  }, [status, session, router])

  if (status === 'loading') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-border border-t-navy" />
          <p className="mt-4 text-sm text-muted">加载中...</p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated' || session?.user?.role !== 'student') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4">
        <div className="max-w-md text-center">
          <h1 className="font-serif text-2xl font-semibold text-ink">访问受限</h1>
          <p className="mt-2 text-sm text-muted">此页面仅对学生开放</p>
          <button
            type="button"
            onClick={() => router.push('/academy/login')}
            className="btn-academy mt-6"
          >
            前往登录
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-border pb-6">
        <p className="eyebrow">Student Portal</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">学生中心</h1>
        <p className="mt-2 text-muted">欢迎，{session?.user?.name}。从这里进入课程、成绩与课表。</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-start gap-4 border border-border bg-surface p-5 transition-colors hover:border-navy/30"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-border bg-paper text-navy">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-ink group-hover:text-navy">{item.title}</span>
                <span className="mt-1 block text-sm text-muted">{item.description}</span>
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
