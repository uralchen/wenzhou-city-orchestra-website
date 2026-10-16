'use client'

import Link from 'next/link'
import Image from 'next/image'
import UserAccountMenu from '@/components/academy/UserAccountMenu'
import { useSession } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'

function NavLink({
  href,
  children,
  active,
  onClick,
}: {
  href: string
  children: React.ReactNode
  active?: boolean
  onClick?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        'relative text-sm font-medium tracking-wide transition-colors',
        active ? 'text-ink' : 'text-ink/70 hover:text-ink'
      )}
    >
      {children}
      <span
        className={cn(
          'absolute -bottom-1 left-0 h-px bg-brass transition-all duration-200',
          active ? 'w-full' : 'w-0 group-hover:w-full'
        )}
      />
    </Link>
  )
}

export default function Navbar() {
  const { status } = useSession()
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const closeMobileMenu = () => setIsMenuOpen(false)

  const links = [
    { href: '/', label: '首页', active: pathname === '/' },
    { href: '/about', label: '乐团介绍', active: pathname === '/about' },
    {
      href: '/concerts',
      label: '演出公告',
      active: pathname === '/concerts' || pathname?.startsWith('/concerts/'),
    },
    {
      href: '/musicians',
      label: '乐团成员',
      active: pathname === '/musicians' || pathname?.startsWith('/musicians/'),
    },
    { href: '/academy', label: '乐队学院', active: pathname?.startsWith('/academy') },
    { href: '/partners', label: '合作单位', active: pathname === '/partners' },
    { href: '/media', label: '媒体库', active: pathname === '/media' },
    { href: '/contact', label: '联系我们', active: pathname === '/contact' },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-paper shadow-soft">
      <div className="container-page">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <Image
              src="/images/logo.png"
              alt="温州城交交响乐团"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-sm object-cover"
              priority
            />
            <span className="truncate font-serif text-lg font-semibold tracking-tight text-ink sm:text-xl">
              温州城交交响乐团
            </span>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex">
            {links.map((link) => (
              <NavLink key={link.href} href={link.href} active={!!link.active}>
                {link.label}
              </NavLink>
            ))}
            {status === 'authenticated' && (
              <NavLink href="/academy/portal" active={pathname === '/academy/portal'}>
                角色入口
              </NavLink>
            )}
            <UserAccountMenu tone="brand" />
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            <UserAccountMenu tone="brand" compact />
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-border bg-surface text-ink"
              aria-label={isMenuOpen ? '关闭菜单' : '打开菜单'}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="border-t border-border bg-paper py-3 lg:hidden">
            <div className="space-y-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMobileMenu}
                  className={cn(
                    'block rounded-sm px-3 py-2.5 text-sm font-medium',
                    link.active ? 'bg-surface text-ink' : 'text-ink/70 hover:bg-surface hover:text-ink'
                  )}
                >
                  {link.label}
                </Link>
              ))}
              {status === 'authenticated' && (
                <Link
                  href="/academy/portal"
                  onClick={closeMobileMenu}
                  className="block rounded-sm px-3 py-2.5 text-sm font-medium text-ink/70 hover:bg-surface hover:text-ink"
                >
                  角色入口
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
