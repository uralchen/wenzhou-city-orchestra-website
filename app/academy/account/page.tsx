'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  getAccountShortcuts,
  getDisplayName,
  getNameInitial,
  getRoleLabel,
  getWorkspaceHref,
} from '@/lib/academy/account'

export default function AcademyAccountPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/academy/login')
    }
  }, [status, router])

  if (status === 'loading' || status === 'unauthenticated' || !session?.user) {
    return (
      <div className="page-shell flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-navy border-t-transparent" />
      </div>
    )
  }

  const user = session.user
  const name = getDisplayName(user.name)
  const roleLabel = getRoleLabel(user.role)
  const shortcuts = getAccountShortcuts(user.role, user.permissions || [])

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-navy">
        <div className="container-page py-12 sm:py-16">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-sm border border-white/20 bg-white/10 font-serif text-2xl text-paper">
              {getNameInitial(name)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-brass">Account</p>
              <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
                欢迎，{name}
              </h1>
              <p className="mt-2 text-sm text-paper/65">
                {roleLabel}
                {user.studentId ? ` · ${user.studentId}` : ''}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page max-w-4xl space-y-12">
          <div>
            <p className="eyebrow">Profile</p>
            <h2 className="section-title mt-2 font-serif">账号信息</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <InfoItem label="姓名" value={name} />
              <InfoItem label="身份" value={roleLabel} />
              <InfoItem label="账号" value={user.studentId || '—'} />
              {user.role === 'student' && (
                <>
                  <InfoItem label="专业" value={user.major || '—'} />
                  <InfoItem label="阶段" value={user.level ? `第 ${user.level} 阶段` : '—'} />
                </>
              )}
            </div>
          </div>

          <div className="border-t border-border pt-12">
            <p className="eyebrow">Shortcuts</p>
            <h2 className="section-title mt-2 font-serif">快捷入口</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {shortcuts.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="border border-border bg-paper p-5 transition-colors hover:border-navy/25"
                >
                  <div className="font-medium text-ink">{item.label}</div>
                  <div className="mt-1 text-sm text-muted">{item.description}</div>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-10 sm:flex-row">
            <Link href={getWorkspaceHref(user.role)} className="btn-academy">
              进入工作台
            </Link>
            <Link href="/academy" className="btn-outline">
              返回学院首页
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/academy' })}
              className="inline-flex items-center justify-center rounded-sm border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-medium text-red-700 hover:bg-red-100"
            >
              退出登录
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border bg-surface px-4 py-3">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 break-all font-medium text-ink">{value}</div>
    </div>
  )
}
