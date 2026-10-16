import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { ADMIN_ROLES, PERMISSIONS, hasPermission } from '@/lib/permissions'
import { NAV_HREF_PERMISSIONS } from '@/lib/academy/nav-access'
import { rateLimit } from '@/lib/rate-limit'

const PERMISSION_MAP: Record<string, string[]> = Object.fromEntries(
  Object.entries(NAV_HREF_PERMISSIONS).map(([href, perms]) => [href, [...perms]])
)

const PUBLIC_ACADEMY_ROUTES = [
  '/academy',
  '/academy/about',
  '/academy/teachers',
  '/academy/contact',
  '/academy/apply',
  '/academy/portal',
]

function isPublicAcademyRoute(pathname: string) {
  return PUBLIC_ACADEMY_ROUTES.some((route) => {
    if (route === '/academy') {
      return pathname === '/academy' || pathname === '/academy/'
    }
    return pathname === route || pathname.startsWith(`${route}/`)
  })
}

function isTeacherPortalRoute(pathname: string) {
  return pathname === '/academy/teacher' || pathname.startsWith('/academy/teacher/')
}

const LEGACY_REDIRECTS: Record<string, string> = {
  '/student': '/academy/student',
  '/students': '/academy/student-affairs/students',
  '/teacher': '/academy/teacher',
  '/admin': '/academy/admin',
}

function redirectToLogin(request: NextRequest) {
  return NextResponse.redirect(new URL('/academy/login', request.url))
}

function redirectToPortal(request: NextRequest) {
  return NextResponse.redirect(new URL('/academy/portal', request.url))
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isAuthCallback = pathname.includes('/api/auth/callback/credentials')
  const isPublicWrite =
    request.method === 'POST' &&
    (pathname === '/api/subscribe' ||
      pathname === '/api/inquiries' ||
      pathname === '/api/apply' ||
      isAuthCallback)

  if (isPublicWrite) {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown'
    // 登录回调单独放宽：全量 e2e 会连续 Credentials 登录多次；公开写接口仍用更严阈值
    const limit = isAuthCallback ? 200 : 20
    if (!rateLimit(`${pathname}:${ip}`, limit, 10 * 60 * 1000).ok) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'RATE_LIMITED', message: '请求过于频繁，请稍后再试' },
        },
        { status: 429 }
      )
    }
    if (isAuthCallback) return NextResponse.next()
  }

  const legacyTarget = LEGACY_REDIRECTS[pathname]
  if (legacyTarget) {
    return NextResponse.redirect(new URL(legacyTarget, request.url))
  }

  if (pathname.startsWith('/academy/admin')) {
    try {
      const token = await getToken({ req: request })
      if (!token) return redirectToLogin(request)

      const userRole = token.role as string
      if (!ADMIN_ROLES.includes(userRole as (typeof ADMIN_ROLES)[number])) {
        return redirectToLogin(request)
      }

      if (pathname.startsWith('/academy/admin/content-map')) {
        if (!['devops', 'dean'].includes(userRole)) {
          return NextResponse.json(
            {
              success: false,
              error: { code: 'FORBIDDEN', message: '仅开发团队可访问内容管理' },
            },
            { status: 403 }
          )
        }
      }

      const requiredPermissions = PERMISSION_MAP[pathname]
      if (requiredPermissions) {
        const userPermissions = (token.permissions as string[]) || []
        if (!hasPermission(userPermissions, requiredPermissions)) {
          return NextResponse.json(
            {
              success: false,
              error: { code: 'FORBIDDEN', message: '权限不足' },
            },
            { status: 403 }
          )
        }
      }

      return NextResponse.next()
    } catch (error) {
      console.error('Middleware error:', error)
      return redirectToLogin(request)
    }
  }

  if (pathname.startsWith('/academy/student-affairs')) {
    try {
      const token = await getToken({ req: request })
      if (!token) return redirectToLogin(request)

      const userRole = token.role as string
      const userPermissions = (token.permissions as string[]) || []
      const allowed =
        userRole === 'student_affairs' ||
        userRole === 'dean' ||
        userRole === 'devops' ||
        hasPermission(userPermissions, PERMISSIONS.STUDENT_AFFAIRS_MANAGE)

      if (!allowed) return redirectToPortal(request)
      return NextResponse.next()
    } catch (error) {
      console.error('Middleware error:', error)
      return redirectToLogin(request)
    }
  }

  if (
    pathname.startsWith('/academy/student') &&
    !isPublicAcademyRoute(pathname)
  ) {
    try {
      const token = await getToken({ req: request })
      if (!token) return redirectToLogin(request)
      if ((token.role as string) !== 'student') return redirectToPortal(request)
      return NextResponse.next()
    } catch (error) {
      console.error('Middleware error:', error)
      return redirectToLogin(request)
    }
  }

  if (isTeacherPortalRoute(pathname)) {
    try {
      const token = await getToken({ req: request })
      if (!token) return redirectToLogin(request)
      if ((token.role as string) !== 'teacher') return redirectToPortal(request)
      return NextResponse.next()
    } catch (error) {
      console.error('Middleware error:', error)
      return redirectToLogin(request)
    }
  }

  if (pathname.startsWith('/academy') && !pathname.startsWith('/academy/login')) {
    if (isPublicAcademyRoute(pathname)) {
      return NextResponse.next()
    }

    try {
      const token = await getToken({ req: request })
      if (!token) return redirectToLogin(request)
      return NextResponse.next()
    } catch (error) {
      console.error('Middleware error:', error)
      return redirectToLogin(request)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/student',
    '/students',
    '/teacher',
    '/admin',
    '/academy/:path*',
    '/api/admin/:path*',
    '/api/teacher/:path*',
    '/api/student/:path*',
    '/api/student-affairs/:path*',
    '/api/content-map',
    '/api/subscribe',
    '/api/inquiries',
    '/api/apply',
    '/api/auth/:path*',
  ],
}
