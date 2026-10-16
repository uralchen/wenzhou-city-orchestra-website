import { hasPermission, hasRole } from '@/lib/permissions'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

const ACADEMIC_ROLES = [
  'admin',
  'academic',
  'academic_office',
  'academic_assistant',
  'devops',
  'dean',
] as const

const IMPORT_ROLES = [...ACADEMIC_ROLES] as const

export function assertAcademicAccess(actor: Actor) {
  if (!hasRole(actor.role, [...ACADEMIC_ROLES])) {
    throw ServiceError.forbidden('Forbidden')
  }
}

export function assertAcademicImportAccess(actor: Actor) {
  if (!hasRole(actor.role, [...IMPORT_ROLES])) {
    throw ServiceError.forbidden('权限不足')
  }
}
