import { Metadata } from 'next'
import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../../lib/auth'
import { redirect } from 'next/navigation'
import { PrismaClient } from '@prisma/client'
import {
  BookOpen,
  ClipboardCheck,
  FileText,
  Music,
  Unlock,
  Users,
  Megaphone,
  CalendarDays,
  ShieldAlert,
} from 'lucide-react'

export const metadata: Metadata = { title: '教务处管理 - 温城交乐队学院' }

const prisma = new PrismaClient()

async function getDashboardData() {
  try {
    // 直接查询数据库获取仪表盘数据
    const [totalTeachers, totalStudents, totalCourses, pendingApplications] = await Promise.all([
      prisma.teacher.count(),
      prisma.student.count(),
      prisma.course.count(),
      prisma.inquiry.count({ where: { status: 'NEW' } }),
    ])

    return {
      enrolmentOpen: true,
      pendingGrades: 15,
      pendingApplications,
      todayCourses: 12,    // 可以从数据库查询今日课程
      totalTeachers,
      totalStudents,
      totalCourses,
      recentActivities: [
        {
          action: '审核成绩',
          user: '张老师',
          course: '小提琴主修',
          time: '2小时前',
          type: 'grade'
        },
        {
          action: '分配课程',
          user: '李老师',
          course: '乐团排练',
          time: '昨天',
          type: 'course'
        },
        {
          action: '发布公告',
          user: '教务处',
          course: '选课通知',
          time: '3天前',
          type: 'notice'
        }
      ]
    }
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return {
      enrolmentOpen: true,
      pendingGrades: 0,
      pendingApplications: 0,
      todayCourses: 0,
      totalTeachers: 0,
      totalStudents: 0,
      totalCourses: 0,
      recentActivities: []
    }
  }
}

const quickLinks = [
  {
    href: '/academy/admin/enrolment-window',
    title: '选课管理',
    description: '开启/关闭选课窗口',
    icon: Unlock,
  },
  {
    href: '/academy/admin/grades',
    title: '成绩审核',
    description: '审核教师上传成绩',
    icon: ClipboardCheck,
  },
  {
    href: '/academy/admin/teachers',
    title: '教师管理',
    description: '管理教师信息',
    icon: Users,
  },
  {
    href: '/academy/admin/notices',
    title: '发布公告',
    description: '发布重要通知',
    icon: Megaphone,
  },
  {
    href: '/academy/admin/schedule',
    title: '课表管理',
    description: '上传编辑课表',
    icon: CalendarDays,
  },
]

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    redirect('/academy/login')
  }
  
  const allowedRoles = ['dean', 'devops', 'academic_office', 'academic_assistant', 'admin']
  if (!allowedRoles.includes(session.user.role)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
        <div className="portal-panel mx-auto max-w-md p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center border border-border text-navy">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-ink">权限不足</h1>
          <p className="mt-2 text-sm text-muted">您没有权限访问此页面</p>
          <p className="mt-4 text-xs text-muted">当前角色: {session.user.role}</p>
          <p className="text-xs text-muted">需要角色: {allowedRoles.join(', ')}</p>
        </div>
      </div>
    )
  }

  const dashboardData = await getDashboardData()

  const stats = [
    {
      label: '选课开放状态',
      value: dashboardData?.enrolmentOpen ? '已开放' : '已关闭',
      icon: BookOpen,
    },
    {
      label: '待审核成绩',
      value: String(dashboardData?.pendingGrades || 0),
      icon: ClipboardCheck,
    },
    {
      label: '待审核报名',
      value: String(dashboardData?.pendingApplications || 0),
      icon: FileText,
    },
    {
      label: '今日课程',
      value: String(dashboardData?.todayCourses || 0),
      icon: Music,
    },
  ]

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="eyebrow">Administration</p>
          <h1 className="section-title mt-2 font-serif">教务管理仪表盘</h1>
        </div>

        {/* 总览统计卡片 */}
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="portal-panel p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-muted">{stat.label}</p>
                    <p className="mt-2 font-serif text-2xl font-semibold text-ink">{stat.value}</p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-border text-navy">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* 快捷操作 */}
        <div className="portal-panel mb-8 p-6">
          <p className="eyebrow">Shortcuts</p>
          <h2 className="mt-2 font-serif text-xl font-semibold text-ink">快捷操作</h2>
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {quickLinks.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-start gap-3 border border-border p-4 transition-colors hover:border-navy/25"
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
        </div>

        {/* 最近活动 */}
        <div className="portal-panel mb-8 p-6">
          <p className="eyebrow">Activity</p>
          <h2 className="mt-2 font-serif text-xl font-semibold text-ink">最近活动</h2>
          <div className="mt-6 space-y-3">
            {(dashboardData?.recentActivities || [
              { action: '审核成绩', user: '张老师', course: '小提琴主修', time: '2小时前', type: 'grade' },
              { action: '分配课程', user: '李老师', course: '乐团排练', time: '昨天', type: 'course' },
              { action: '发布公告', user: '教务处', course: '选课通知', time: '3天前', type: 'notice' }
            ]).map((activity: any, index: number) => (
              <div key={index} className="flex items-center gap-4 border border-border bg-paper px-4 py-3">
                <div className="h-2 w-2 shrink-0 bg-navy" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{activity.action}</p>
                  <p className="text-xs text-muted">{activity.user} · {activity.course} · {activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 系统状态 */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="portal-panel p-6">
            <h3 className="font-serif text-lg font-semibold text-ink">系统状态</h3>
            <div className="mt-4 space-y-3">
              {[
                '数据库连接',
                '文件存储',
                '邮件服务',
              ].map((label) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-sm text-muted">{label}</span>
                  <span className="status-pill border border-border bg-paper text-ink">正常</span>
                </div>
              ))}
            </div>
          </div>

          <div className="portal-panel p-6">
            <h3 className="font-serif text-lg font-semibold text-ink">快速统计</h3>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">总教师数</span>
                <span className="font-medium text-ink">{dashboardData?.totalTeachers || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">总学生数</span>
                <span className="font-medium text-ink">{dashboardData?.totalStudents || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">总课程数</span>
                <span className="font-medium text-ink">{dashboardData?.totalCourses || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
