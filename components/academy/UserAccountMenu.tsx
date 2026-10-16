'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { signOut, useSession } from 'next-auth/react'
import { ChevronDown, LayoutDashboard, LogOut, UserRound } from 'lucide-react'
import {
  canSwitchWorkspace,
  getDisplayName,
  getNameInitial,
  getRoleLabel,
  getWorkspaceHref,
} from '@/lib/academy/account'
import { cn } from '@/lib/utils'

type UserAccountMenuProps = {
  align?: 'right' | 'left'
  tone?: 'light' | 'brand'
  compact?: boolean
}

export default function UserAccountMenu({
  align = 'right',
  tone = 'light',
  compact = false,
}: UserAccountMenuProps) {
  const { data: session, status } = useSession()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (status === 'loading') {
    return <div className="h-10 w-10 rounded-sm bg-border/70 animate-pulse" aria-hidden />
  }

  if (status !== 'authenticated' || !session?.user) {
    return (
      <Link
        href="/academy/login"
        className={cn(
          'inline-flex items-center rounded-sm px-4 py-2 text-sm font-medium text-white transition-colors',
          tone === 'brand' ? 'bg-ink hover:bg-ink/90' : 'bg-navy hover:bg-navy-soft'
        )}
      >
        登录
      </Link>
    )
  }

  const name = getDisplayName(session.user.name)
  const roleLabel = getRoleLabel(session.user.role)
  const workspaceHref = getWorkspaceHref(session.user.role)
  const showSwitch = canSwitchWorkspace(session.user.role)

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-sm border border-border bg-surface py-1 pl-1 pr-2 shadow-soft transition-colors hover:bg-paper"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-navy text-sm font-semibold text-paper">
          {getNameInitial(name)}
        </span>
        {!compact && (
          <span className="hidden flex-col items-start pr-1 text-left sm:flex">
            <span className="max-w-[7.5rem] truncate text-sm font-semibold leading-4 text-ink">{name}</span>
            <span className="text-[11px] leading-4 text-muted">{roleLabel}</span>
          </span>
        )}
        <ChevronDown className={cn('h-4 w-4 text-muted transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            'absolute z-50 mt-2 w-64 overflow-hidden rounded-md border border-border bg-surface shadow-panel',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          <div className="border-b border-border bg-paper px-4 py-3">
            <div className="truncate text-sm font-semibold text-ink">{name}</div>
            <div className="mt-0.5 text-xs text-muted">
              {roleLabel}
              {session.user.studentId ? ` · ${session.user.studentId}` : ''}
            </div>
          </div>
          <div className="p-2">
            <Link
              href="/academy/account"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm text-ink hover:bg-paper"
            >
              <UserRound className="h-4 w-4 text-muted" />
              个人中心
            </Link>
            <Link
              href={workspaceHref}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm text-ink hover:bg-paper"
            >
              <LayoutDashboard className="h-4 w-4 text-muted" />
              进入工作台
            </Link>
            {showSwitch && (
              <Link
                href="/academy/portal"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm text-ink hover:bg-paper"
              >
                <LayoutDashboard className="h-4 w-4 text-brass" />
                切换工作台
              </Link>
            )}
          </div>
          <div className="border-t border-border p-2">
            <button
              type="button"
              role="menuitem"
              onClick={() => signOut({ callbackUrl: '/academy' })}
              className="flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-sm text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              退出登录
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
