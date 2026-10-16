'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import { LogOut, Menu, ArrowLeftRight, ExternalLink, UserRound } from 'lucide-react'
import UserAccountMenu from '@/components/academy/UserAccountMenu'
import { getRoleLabel } from '@/lib/academy/account'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ACADEMY_NAVIGATION,
  SECTION_TITLES,
  getPortalSection,
  isNavItemActive,
  type AcademyPortalSection,
} from '@/lib/academy/navigation'
import { filterAcademyNavigation } from '@/lib/academy/nav-access'
import { cn } from '@/lib/utils'

type AcademySidebarProps = {
  mobileOpen: boolean
  onMobileClose: () => void
}

function SidebarContent({
  section,
  pathname,
  onNavigate,
}: {
  section: AcademyPortalSection
  pathname: string
  onNavigate?: () => void
}) {
  const { data: session, status } = useSession()
  const groups = useMemo(() => {
    const nav = ACADEMY_NAVIGATION[section]
    if (status === 'loading') return nav
    return filterAcademyNavigation(section, nav, {
      role: session?.user?.role ?? '',
      permissions: session?.user?.permissions ?? [],
    })
  }, [section, session?.user?.role, session?.user?.permissions, status])

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="border-b border-border px-4 py-5">
        <Link href="/academy" className="group flex items-center gap-3" onClick={onNavigate}>
          <Image
            src="/images/logo.png"
            alt="温城交乐队学院"
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 rounded-sm object-cover"
          />
          <div>
            <div className="text-sm font-semibold text-ink transition-colors group-hover:text-navy">
              温城交乐队学院
            </div>
            <div className="text-xs text-muted">{SECTION_TITLES[section]}</div>
          </div>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label={`${SECTION_TITLES[section]}导航`}>
        {groups.map((group, groupIndex) => (
          <div key={groupIndex} className={groupIndex > 0 ? 'mt-6' : ''}>
            {group.label && (
              <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {group.label}
              </div>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isNavItemActive(pathname, item)
                const Icon = item.icon
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        'flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-colors',
                        active
                          ? 'bg-navy text-paper'
                          : 'text-ink/80 hover:bg-paper hover:text-ink'
                      )}
                      aria-current={active ? 'page' : undefined}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden />
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-2 border-t border-border p-4">
        {session?.user && (
          <Link
            href="/academy/account"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-sm border border-border bg-paper px-3 py-2 transition-colors hover:bg-surface"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-navy text-xs font-semibold text-paper">
              {(session.user.name || '用').slice(0, 1)}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-ink">{session.user.name}</div>
              <div className="truncate text-xs text-muted">{getRoleLabel(session.user.role)}</div>
            </div>
            <UserRound className="ml-auto h-4 w-4 text-muted" />
          </Link>
        )}

        <Link
          href="/academy/portal"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm text-muted hover:bg-paper hover:text-ink"
        >
          <ArrowLeftRight className="h-4 w-4" aria-hidden />
          切换工作台
        </Link>

        <Link
          href="/academy"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm text-muted hover:bg-paper hover:text-ink"
        >
          <ExternalLink className="h-4 w-4" aria-hidden />
          学院首页
        </Link>

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: '/academy/login' })}
          className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-sm text-red-700 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" aria-hidden />
          退出登录
        </button>
      </div>
    </div>
  )
}

export default function AcademySidebar({ mobileOpen, onMobileClose }: AcademySidebarProps) {
  const pathname = usePathname() || ''
  const section = getPortalSection(pathname)

  useEffect(() => {
    onMobileClose()
  }, [pathname, onMobileClose])

  if (!section) return null

  return (
    <>
      <aside className="fixed inset-y-0 z-40 hidden w-64 flex-col border-r border-border bg-surface lg:flex">
        <SidebarContent section={section} pathname={pathname} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-ink/40 lg:hidden" onClick={onMobileClose} aria-hidden />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 border-r border-border bg-surface transform transition-transform duration-200 lg:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-hidden={!mobileOpen}
      >
        <SidebarContent section={section} pathname={pathname} onNavigate={onMobileClose} />
      </aside>
    </>
  )
}

export function AcademyPortalHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const pathname = usePathname() || ''
  const section = getPortalSection(pathname)

  if (!section) return null

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur-sm lg:px-6">
      <button
        type="button"
        className="inline-flex items-center justify-center rounded-sm border border-border p-2 text-muted hover:bg-paper lg:hidden"
        onClick={onMenuClick}
        aria-label="打开导航菜单"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] uppercase tracking-[0.14em] text-muted">{SECTION_TITLES[section]}</div>
        <div className="truncate text-sm font-semibold text-ink">学院管理系统</div>
      </div>
      <UserAccountMenu compact />
    </header>
  )
}

export function useAcademyPortalLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const openMobileMenu = useCallback(() => setMobileOpen(true), [])
  const closeMobileMenu = useCallback(() => setMobileOpen(false), [])

  return {
    mobileOpen,
    openMobileMenu,
    closeMobileMenu,
  }
}
