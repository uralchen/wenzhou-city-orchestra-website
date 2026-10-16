"use client"
import Link from 'next/link'
import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'

const navItems = [
  { href: '/', label: '首页' },
  { href: '/about', label: '关于' },
  { href: '/musicians', label: '乐团成员' },
  { href: '/concerts', label: '演出日历' },
  { href: '/academy', label: '温城交乐队学院' },
  { href: '/notifications', label: '通知公告' },
  { href: '/admin', label: '教务管理' },
  { href: '/media', label: '媒体库' },
  { href: '/contact', label: '联系' },
]

export default function AdminNavbar() {
  const [open, setOpen] = useState(false)
  const { data: session } = useSession()

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-white/20 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="h-10 w-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
              <span className="text-white font-bold text-lg">🎵</span>
            </div>
            <span className="font-bold text-xl text-gray-900 group-hover:text-purple-600 transition-colors duration-200">
              温州城交交响乐团
            </span>
          </Link>
          
          <nav className="hidden md:flex gap-8">
            {navItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href} 
                className={`font-medium transition-all duration-200 relative group ${
                  item.href === '/admin' 
                    ? 'text-purple-600' 
                    : 'text-gray-700 hover:text-purple-600'
                }`}
              >
                {item.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 group-hover:w-full transition-all duration-200"></span>
              </Link>
            ))}
          </nav>

          {/* 用户信息和退出按钮 */}
          {session && (
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                欢迎，{session.user?.name}
              </span>
              <button
                onClick={() => signOut()}
                className="bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-lg hover:from-red-600 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                退出
              </button>
            </div>
          )}
          
          <button
            aria-label="切换菜单"
            className="md:hidden inline-flex items-center justify-center rounded-lg border border-gray-300 p-2 hover:bg-gray-50 transition-colors duration-200"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="text-gray-600 text-xl">≡</span>
          </button>
        </div>
      </div>
      
      {open && (
        <div className="md:hidden border-t border-gray-200 bg-white/95 backdrop-blur-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col gap-3">
              {navItems.map((item) => (
                <Link 
                  key={item.href} 
                  href={item.href} 
                  className={`py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
                    item.href === '/admin' 
                      ? 'text-purple-600 bg-purple-50' 
                      : 'text-gray-700 hover:text-purple-600 hover:bg-purple-50'
                  }`}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              {session && (
                <div className="pt-3 border-t border-gray-200">
                  <div className="px-4 py-2 text-sm text-gray-600">
                    欢迎，{session.user?.name}
                  </div>
                  <button
                    onClick={() => {
                      signOut()
                      setOpen(false)
                    }}
                    className="w-full text-left py-3 px-4 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-all duration-200"
                  >
                    退出登录
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}



