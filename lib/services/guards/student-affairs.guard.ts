import { hasPermission, hasRole, PERMISSIONS } from '@/lib/permissions'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

const STUDENT_AFFAIRS_ROLES = [
  'dean',
  'devops',
  'academic_office',
  'academic_assistant',
  'admin',
  'student_affairs',
] as const

export function assertStudentAffairsAccess(actor: Actor) {
  const allowed =
    hasRole(actor.role, [...STUDENT_AFFAIRS_ROLES]) ||
    hasPermission(actor.permissions, PERMISSIONS.STUDENT_AFFAIRS_MANAGE)

  if (!allowed) {
    throw ServiceError.forbidden('Insufficient permissions')
  }
}
