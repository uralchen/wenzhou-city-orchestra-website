"use client"
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Shield, SlidersHorizontal, BarChart3, Wrench } from 'lucide-react'

const inputClass =
  'w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-navy'

export default function SettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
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

      setLoading(false)
    }
  }, [status, session, router])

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
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">系统设置</h1>
        <p className="mt-2 text-sm text-muted">学务处系统配置与权限管理</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="portal-panel p-5">
          <div className="mb-4 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-border bg-paper text-navy">
              <Shield className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-semibold text-ink">权限管理</h3>
              <p className="text-sm text-muted">管理用户角色与权限</p>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { title: '院长权限', desc: '最高权限，可访问所有功能' },
              { title: '学务员权限', desc: '学生管理、请假审批、奖惩记录' },
              { title: '教务助理权限', desc: '基础学务管理功能' },
            ].map((item) => (
              <div key={item.title} className="flex items-center justify-between border border-border bg-paper p-3 rounded-md">
                <div>
                  <p className="font-medium text-ink">{item.title}</p>
                  <p className="text-sm text-muted">{item.desc}</p>
                </div>
                <span className="rounded-sm border border-navy/30 px-2 py-0.5 text-xs text-navy">已启用</span>
              </div>
            ))}
          </div>
        </div>

        <div className="portal-panel p-5">
          <div className="mb-4 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-border bg-paper text-navy">
              <SlidersHorizontal className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-semibold text-ink">系统配置</h3>
              <p className="text-sm text-muted">学务处系统参数设置</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">默认学生状态</label>
              <select className={inputClass}>
                <option value="active">在校</option>
                <option value="suspended">休学</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">请假审批时限（天）</label>
              <input type="number" defaultValue="7" className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">通知提醒时间</label>
              <input type="time" defaultValue="09:00" className={inputClass} />
            </div>
          </div>
        </div>

        <div className="portal-panel p-5">
          <div className="mb-4 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-border bg-paper text-navy">
              <BarChart3 className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-semibold text-ink">数据统计</h3>
              <p className="text-sm text-muted">学务处数据概览</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: '总学生数', value: '156' },
              { label: '待审批请假', value: '23' },
              { label: '奖惩记录', value: '89' },
              { label: '有效公告', value: '12' },
            ].map((item) => (
              <div key={item.label} className="border border-border bg-paper p-4 text-center rounded-md">
                <div className="font-serif text-2xl font-semibold text-ink">{item.value}</div>
                <div className="mt-1 text-sm text-muted">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="portal-panel p-5">
          <div className="mb-4 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-border bg-paper text-navy">
              <Wrench className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-semibold text-ink">系统维护</h3>
              <p className="text-sm text-muted">数据备份与系统维护</p>
            </div>
          </div>
          <div className="space-y-3">
            <button type="button" className="btn-academy w-full">导出学生数据</button>
            <button type="button" className="btn-outline w-full">备份系统数据</button>
            <button type="button" className="btn-outline w-full">清理过期数据</button>
            <button type="button" className="btn-outline w-full">重置系统设置</button>
          </div>
        </div>
      </div>

      <div className="portal-panel mt-6 p-5">
        <h3 className="mb-4 font-semibold text-ink">当前用户信息</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <p className="text-sm text-muted">用户名</p>
            <p className="font-medium text-ink">{session?.user?.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted">角色</p>
            <p className="font-medium text-ink">{session?.user?.role}</p>
          </div>
          <div>
            <p className="text-sm text-muted">权限</p>
            <p className="font-medium text-ink">
              {(session?.user?.permissions || []).length} 个权限
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
