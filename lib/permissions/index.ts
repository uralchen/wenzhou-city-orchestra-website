export const PERMISSIONS = {
  GRADES_APPROVE: 'grades:approve',
  USERS_MANAGE: 'users:manage',
  ENROLMENT_TOGGLE: 'enrolment:toggle',
  ENROLMENT_PUSH: 'enrolment:push',
  COURSES_ASSIGN: 'courses:assign',
  COURSES_MODIFY: 'courses:modify',
  NOTICES_PUBLISH: 'notices:publish',
  AUDITS_VIEW: 'audits:view',
  PERMISSIONS_MANAGE: 'permissions:manage',
  CONTENT_MANAGE: 'content:manage',
  STUDENT_AFFAIRS_MANAGE: 'student_affairs:manage',
  INQUIRIES_VIEW: 'inquiries:view',
  INQUIRIES_UPDATE: 'inquiries:update',
} as const

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]

export const ROLE_LEVEL: Record<string, number> = {
  dean: 100,
  devops: 95,
  academic_office: 80,
  academic_assistant: 60,
  student_affairs: 55,
  teacher: 40,
  student: 20,
  admin: 10,
}

export const ADMIN_ROLES = [
  'dean',
  'devops',
  'academic_office',
  'academic_assistant',
  'admin',
] as const

export function hasPermission(
  permissions: string[] | undefined,
  required: string | string[]
): boolean {
  if (!permissions?.length) return false
  const requiredList = Array.isArray(required) ? required : [required]
  return requiredList.some((p) => permissions.includes(p))
}

export function hasRole(role: string | undefined, allowed: string[]): boolean {
  if (!role) return false
  return allowed.includes(role)
}

export function canManageContent(
  role: string | undefined,
  permissions: string[] | undefined
): boolean {
  return (
    hasRole(role, ['dean', 'devops']) ||
    hasPermission(permissions, PERMISSIONS.CONTENT_MANAGE)
  )
}
