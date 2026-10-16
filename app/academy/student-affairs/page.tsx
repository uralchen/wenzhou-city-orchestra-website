"use client"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  Users,
  Upload,
  FileText,
  Award,
  Bell,
  Settings,
  Clock,
} from 'lucide-react'

interface DashboardStats {
  totalStudents: number
  activeStudents: number
  pendingLeaves: number
  totalLeaves: number
  recentRewards: number
  recentNotices: number
}

interface RecentLeave {
  id: number
  studentName: string
  studentId: string
  reason: string
  startDate: string
  endDate: string
  days: number
  status: string
  createdAt: string
  student: {
    name: string
    studentId: string
    className: string
  }
}

interface RecentReward {
  id: number
  studentName: string
  studentId: string
  type: string
  title: string
  description: string
  date: string
  student: {
    name: string
    studentId: string
    className: string
  }
}

interface RecentNotice {
  id: number
  title: string
  content: string
  isPinned: boolean
  createdAt: string
}

const QUICK_LINKS = [
  {
    href: '/academy/student-affairs/students',
    title: '学生管理',
    description: '学生信息管理、档案维护',
    icon: Users,
  },
  {
    href: '/academy/student-affairs/students/upload',
    title: '资料上传',
    description: '批量导入学生信息',
    icon: Upload,
  },
  {
    href: '/academy/student-affairs/leaves',
    title: '请假管理',
    description: '请假申请审批、记录管理',
    icon: FileText,
  },
  {
    href: '/academy/student-affairs/rewards',
    title: '奖惩管理',
    description: '奖励处分记录、档案管理',
    icon: Award,
  },
  {
    href: '/academy/student-affairs/notifications',
    title: '学务公告',
    description: '发布学务通知、重要公告',
    icon: Bell,
  },
  {
    href: '/academy/student-affairs/settings',
    title: '系统设置',
    description: '权限管理、系统配置',
    icon: Settings,
  },
]

export default function StudentAffairsDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentLeaves, setRecentLeaves] = useState<RecentLeave[]>([])
  const [recentRewards, setRecentRewards] = useState<RecentReward[]>([])
  const [recentNotices, setRecentNotices] = useState<RecentNotice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/academy/login')
      return
    }

    if (status === 'authenticated') {
      const role = session?.user?.role
      const permissions = session?.user?.permissions || []
      
      if (!['dean', 'devops', 'academic_office', 'academic_assistant', 'admin'].includes(role) && 
          !permissions.includes('student_affairs:manage')) {
        router.push('/academy/portal')
        return
      }

      fetchDashboardData()
    }
  }, [status, session, router])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/student-affairs/dashboard')
      if (response.ok) {
        const json = await response.json()
        const data = json.success ? json.data : json
        setStats(data.stats)
        setRecentLeaves(data.recentLeaves)
        setRecentRewards(data.recentRewardRecords)
        setRecentNotices(data.recentNoticeList)
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-border border-t-navy" />
          <p className="mt-4 text-sm text-muted">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-border pb-6">
        <p className="eyebrow">Student Affairs</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">学务处管理</h1>
        <p className="mt-2 text-muted">学生事务综合管理平台</p>
      </div>

      {stats && (
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: '总学生数', value: stats.totalStudents },
            { label: '在校学生', value: stats.activeStudents },
            { label: '待审批请假', value: stats.pendingLeaves },
            { label: '奖惩记录', value: stats.recentRewards },
          ].map((item) => (
            <div key={item.label} className="portal-panel p-5">
              <p className="text-sm text-muted">{item.label}</p>
              <p className="mt-1 font-serif text-3xl font-semibold text-ink">{item.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="portal-panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-ink">待审批请假</h3>
            <Link href="/academy/student-affairs/leaves" className="text-sm text-navy hover:underline">
              查看全部
            </Link>
          </div>
          <div className="space-y-3">
            {recentLeaves.length > 0 ? (
              recentLeaves.map((leave) => (
                <div key={leave.id} className="flex items-center justify-between border border-border bg-paper p-3 rounded-md">
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{leave.student.name}</p>
                    <p className="text-sm text-muted truncate">{leave.reason}</p>
                    <p className="mt-0.5 text-xs text-muted">{leave.days}天</p>
                  </div>
                  <span className="ml-3 shrink-0 inline-flex items-center gap-1 rounded-sm border border-border px-2 py-0.5 text-xs text-muted">
                    <Clock className="h-3 w-3" />
                    待审批
                  </span>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-sm text-muted">暂无待审批请假</p>
            )}
          </div>
        </div>

        <div className="portal-panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-ink">最近奖惩</h3>
            <Link href="/academy/student-affairs/rewards" className="text-sm text-navy hover:underline">
              查看全部
            </Link>
          </div>
          <div className="space-y-3">
            {recentRewards.length > 0 ? (
              recentRewards.map((reward) => (
                <div key={reward.id} className="flex items-center justify-between border border-border bg-paper p-3 rounded-md">
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{reward.student.name}</p>
                    <p className="text-sm text-muted truncate">{reward.title}</p>
                    <p className="mt-0.5 text-xs text-muted">{new Date(reward.date).toLocaleDateString()}</p>
                  </div>
                  <span className={`ml-3 shrink-0 rounded-sm border px-2 py-0.5 text-xs ${
                    reward.type === 'reward'
                      ? 'border-navy/30 text-navy'
                      : 'border-border text-muted'
                  }`}>
                    {reward.type === 'reward' ? '奖励' : '处分'}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-sm text-muted">暂无奖惩记录</p>
            )}
          </div>
        </div>

        <div className="portal-panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-ink">最近公告</h3>
            <Link href="/academy/student-affairs/notifications" className="text-sm text-navy hover:underline">
              查看全部
            </Link>
          </div>
          <div className="space-y-3">
            {recentNotices.length > 0 ? (
              recentNotices.map((notice) => (
                <div key={notice.id} className="border border-border bg-paper p-3 rounded-md">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-ink">{notice.title}</p>
                      <p className="mt-1 text-sm text-muted line-clamp-2">{notice.content}</p>
                      <p className="mt-1 text-xs text-muted">
                        {new Date(notice.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {notice.isPinned && (
                      <span className="shrink-0 rounded-sm border border-brass/40 px-2 py-0.5 text-xs text-brass">
                        置顶
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-sm text-muted">暂无公告</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
