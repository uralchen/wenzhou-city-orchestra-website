import {
  ADMIN_ROLES,
  PERMISSIONS,
  hasPermission,
  hasRole,
} from '@/lib/permissions'
import type { AcademyNavGroup, AcademyPortalSection } from '@/lib/academy/navigation'

export type NavAccessContext = {
  role: string
  permissions: string[]
}

/** 进入教务处工作台所需的任一权限（与 middleware / portal 保持一致） */
export const ADMIN_PORTAL_PERMISSIONS = [
  PERMISSIONS.GRADES_APPROVE,
  PERMISSIONS.USERS_MANAGE,
  PERMISSIONS.ENROLMENT_TOGGLE,
  PERMISSIONS.ENROLMENT_PUSH,
  PERMISSIONS.COURSES_ASSIGN,
  PERMISSIONS.COURSES_MODIFY,
  PERMISSIONS.NOTICES_PUBLISH,
  PERMISSIONS.AUDITS_VIEW,
  PERMISSIONS.PERMISSIONS_MANAGE,
  PERMISSIONS.CONTENT_MANAGE,
  PERMISSIONS.INQUIRIES_VIEW,
  PERMISSIONS.INQUIRIES_UPDATE,
] as const

export const STUDENT_AFFAIRS_ROLES = [
  'dean',
  'devops',
  'academic_office',
  'academic_assistant',
  'admin',
  'student_affairs',
] as const

/**
 * RBAC §14：UI 层按 href 过滤导航（满足任一 permission 即可见）。
 * 供 Sidebar 与 middleware 共用，避免菜单与路由鉴权不一致。
 */
export const NAV_HREF_PERMISSIONS: Record<string, readonly string[]> = {
  '/academy/admin': ADMIN_PORTAL_PERMISSIONS,
  '/academy/admin/enrolment-window': [PERMISSIONS.ENROLMENT_TOGGLE],
  '/academy/admin/push-available': [PERMISSIONS.ENROLMENT_PUSH],
  '/academy/admin/courses': [PERMISSIONS.COURSES_ASSIGN, PERMISSIONS.COURSES_MODIFY],
  '/academy/admin/schedule': [PERMISSIONS.COURSES_MODIFY],
  '/academy/admin/grades': [PERMISSIONS.GRADES_APPROVE],
  '/academy/admin/teachers': [PERMISSIONS.USERS_MANAGE],
  '/academy/admin/students': [PERMISSIONS.USERS_MANAGE],
  '/academy/admin/notices': [PERMISSIONS.NOTICES_PUBLISH],
  '/academy/admin/permissions': [PERMISSIONS.PERMISSIONS_MANAGE],
  '/academy/admin/audit': [PERMISSIONS.AUDITS_VIEW],
  '/academy/admin/content-map': [PERMISSIONS.CONTENT_MANAGE],
  '/academy/admin/inquiries': [PERMISSIONS.INQUIRIES_VIEW],
  '/academy/student-affairs': [PERMISSIONS.STUDENT_AFFAIRS_MANAGE],
  '/academy/student-affairs/students': [PERMISSIONS.STUDENT_AFFAIRS_MANAGE],
  '/academy/student-affairs/students/upload': [PERMISSIONS.STUDENT_AFFAIRS_MANAGE],
  '/academy/student-affairs/leaves': [PERMISSIONS.STUDENT_AFFAIRS_MANAGE],
  '/academy/student-affairs/rewards': [PERMISSIONS.STUDENT_AFFAIRS_MANAGE],
  '/academy/student-affairs/notifications': [PERMISSIONS.STUDENT_AFFAIRS_MANAGE],
  '/academy/student-affairs/settings': [PERMISSIONS.STUDENT_AFFAIRS_MANAGE],
}

export function canAccessStudentAffairsPortal(ctx: NavAccessContext): boolean {
  return (
    hasRole(ctx.role, [...STUDENT_AFFAIRS_ROLES]) ||
    hasPermission(ctx.permissions, PERMISSIONS.STUDENT_AFFAIRS_MANAGE)
  )
}

export function canAccessAdminPortal(ctx: NavAccessContext): boolean {
  return (
    hasRole(ctx.role, [...ADMIN_ROLES]) &&
    hasPermission(ctx.permissions, [...ADMIN_PORTAL_PERMISSIONS])
  )
}

export function canAccessNavHref(
  href: string,
  section: AcademyPortalSection,
  ctx: NavAccessContext
): boolean {
  if (section === 'teacher' || section === 'student') {
    return true
  }

  if (section === 'student-affairs') {
    return canAccessStudentAffairsPortal(ctx)
  }

  if (section === 'admin') {
    if (!hasRole(ctx.role, [...ADMIN_ROLES])) {
      return false
    }

    if (href === '/academy/admin/content-map') {
      return hasRole(ctx.role, ['devops', 'dean'])
    }

    const required = NAV_HREF_PERMISSIONS[href]
    if (!required) {
      return hasPermission(ctx.permissions, [...ADMIN_PORTAL_PERMISSIONS])
    }

    return hasPermission(ctx.permissions, [...required])
  }

  return true
}

/** RBAC §14：过滤 Sidebar 导航组，移除无权限菜单项与空分组 */
export function filterAcademyNavigation(
  section: AcademyPortalSection,
  groups: AcademyNavGroup[],
  ctx: NavAccessContext
): AcademyNavGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canAccessNavHref(item.href, section, ctx)),
    }))
    .filter((group) => group.items.length > 0)
}
