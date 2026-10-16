'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import UserAccountMenu from '@/components/academy/UserAccountMenu'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { href: '/academy', label: '学院首页', exact: true },
  { href: '/academy/about', label: '学院介绍' },
  { href: '/academy/teachers', label: '教师团队' },
  { href: '/academy/apply', label: '招生报名' },
  { href: '/academy/contact', label: '联系我们' },
]

export default function AcademyPublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const isLoginPage = pathname === '/academy/login'

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-paper shadow-soft">
      <div className="container-page">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/academy" className="flex min-w-0 items-center gap-3">
            <Image
              src="/images/logo.png"
              alt="温城交乐队学院"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-sm object-cover"
              priority
            />
            <div className="min-w-0">
              <div className="truncate font-serif text-lg font-semibold tracking-tight text-ink">
                温城交乐队学院
              </div>
              <div className="hidden text-[11px] tracking-wide text-muted sm:block">
                Wenzhou City Orchestra Academy
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((link) => {
              const active = link.exact
                ? pathname === link.href
                : pathname === link.href || pathname?.startsWith(`${link.href}/`)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'relative text-sm font-medium transition-colors',
                    active ? 'text-navy' : 'text-muted hover:text-ink'
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      'absolute -bottom-1 left-0 h-px bg-brass transition-all',
                      active ? 'w-full' : 'w-0'
                    )}
                  />
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            {!isLoginPage && <UserAccountMenu />}
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-border text-ink md:hidden"
              onClick={() => setMobileOpen((value) => !value)}
              aria-label={mobileOpen ? '关闭菜单' : '打开菜单'}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="space-y-1 border-t border-border py-3 md:hidden">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-sm px-3 py-2.5 text-sm text-muted hover:bg-surface hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  )
}
