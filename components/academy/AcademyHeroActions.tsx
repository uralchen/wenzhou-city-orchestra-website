'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { ArrowRight } from 'lucide-react'
import {
  getDisplayName,
  getRoleLabel,
  getWorkspaceHref,
} from '@/lib/academy/account'

export default function AcademyHeroActions() {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return (
      <div className="flex flex-col items-start gap-4 animate-pulse">
        <div className="h-6 w-40 rounded-sm bg-white/15" />
        <div className="flex gap-3">
          <div className="h-11 w-32 rounded-sm bg-white/15" />
          <div className="h-11 w-32 rounded-sm bg-white/15" />
        </div>
      </div>
    )
  }

  if (status === 'authenticated' && session?.user) {
    const name = getDisplayName(session.user.name)
    const roleLabel = getRoleLabel(session.user.role)
    const workspaceHref = getWorkspaceHref(session.user.role)

    return (
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-brass">Welcome back</p>
        <p className="mb-2 font-serif text-3xl font-semibold text-paper sm:text-4xl">欢迎，{name}</p>
        <p className="mb-8 text-paper/70">{roleLabel}已登录 · 继续你的学院工作</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={workspaceHref}
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-brass px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-brass-dark"
          >
            进入工作台
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/academy/account"
            className="inline-flex items-center justify-center rounded-sm border border-white/25 bg-white/5 px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-white/10"
          >
            个人中心
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Link
        href="/academy/login"
        className="inline-flex items-center justify-center gap-2 rounded-sm bg-brass px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-brass-dark"
      >
        学生/教师登录
        <ArrowRight className="h-4 w-4" />
      </Link>
      <Link
        href="/academy/apply"
        className="inline-flex items-center justify-center rounded-sm border border-white/25 bg-white/5 px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-white/10"
      >
        立即报名
      </Link>
    </div>
  )
}
