"use client"

import { useEffect, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, Shield, GraduationCap, School, Users, Settings } from 'lucide-react'

export default function PortalPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const role = session?.user?.role || ''
  const permissions: string[] = (session?.user?.permissions as any) || []

  const canAcademic = useMemo(() => {
    return permissions.some(p => [
      'grades:approve','users:manage','enrolment:toggle','enrolment:push','courses:assign','courses:modify','notices:publish','audits:view','permissions:manage'
    ].includes(p)) || ['dean','devops','academic_office','academic_assistant','admin'].includes(role)
  }, [permissions, role])

  const canStudentAffairs = useMemo(() => {
    return permissions.some(p => ['student_affairs:manage'].includes(p)) || ['dean','devops','academic_office','academic_assistant','admin'].includes(role)
  }, [permissions, role])

  const canTeacher = useMemo(() => {
    return role === 'teacher' || canAcademic
  }, [role, canAcademic])

  const canStudent = useMemo(() => role === 'student', [role])

  const canDevOps = useMemo(() => {
    return role === 'devops' || role === 'dean'
  }, [role])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/academy/login')
    }
  }, [status, router])

  const entries = [
    {
      href: '/academy/teacher',
      title: '教师入口',
      description: '课程 / 成绩 / 学生',
      enabled: canTeacher,
      icon: GraduationCap,
    },
    {
      href: '/academy/admin',
      title: '教务处入口',
      description: '课程 / 选课 / 成绩审核',
      enabled: canAcademic,
      icon: Shield,
    },
    {
      href: '/academy/student-affairs',
      title: '学务处入口',
      description: '学生 / 请假 / 奖惩',
      enabled: canStudentAffairs,
      icon: Users,
    },
    {
      href: '/academy/student',
      title: '学生中心',
      description: '我的课程 / 课表 / 成绩',
      enabled: canStudent,
      icon: School,
    },
    {
      href: '/academy/admin/content-map',
      title: '内容管理中心',
      description: '网站内容 / 媒体管理',
      enabled: canDevOps,
      icon: Settings,
    },
  ]

  if (status === 'loading') {
    return (
      <div className="page-shell flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-navy border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-navy">
        <div className="container-page py-14 sm:py-16">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brass">Portal</p>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
            {session?.user?.name ? `欢迎，${session.user.name}` : '角色入口'}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-paper/65 sm:text-base">
            根据您的权限选择进入对应工作台
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page max-w-4xl">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {entries.map((entry) => {
              const Icon = entry.icon
              return (
                <Link
                  key={entry.href}
                  href={entry.enabled ? entry.href : '#'}
                  aria-disabled={!entry.enabled}
                  className={`group flex items-start justify-between gap-4 border border-border bg-paper p-5 transition-colors ${
                    entry.enabled
                      ? 'hover:border-navy/25'
                      : 'pointer-events-none opacity-40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-navy" />
                      <span className="font-medium text-ink">{entry.title}</span>
                    </div>
                    <p className="mt-1.5 text-sm text-muted">{entry.description}</p>
                  </div>
                  {entry.enabled && (
                    <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-navy" />
                  )}
                </Link>
              )
            })}
          </div>

          <div className="mt-10 text-center">
            <Link href="/academy" className="text-sm text-navy hover:text-navy-soft">
              返回学院首页
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
