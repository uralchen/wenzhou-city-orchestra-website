import { hasPermission, hasRole } from '@/lib/permissions'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

const SCHEDULE_ROLES = ['admin', 'academic_office', 'dean', 'devops'] as const

export function assertScheduleAccess(actor: Actor) {
  const allowed =
    hasRole(actor.role, [...SCHEDULE_ROLES]) ||
    hasPermission(actor.permissions, 'courses:modify')

  if (!allowed) {
    throw ServiceError.forbidden('Insufficient permissions')
  }
}
