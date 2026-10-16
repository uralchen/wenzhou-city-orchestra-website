import { hasPermission } from '@/lib/permissions'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

export function assertTeacher(actor: Actor) {
  if (actor.role !== 'teacher') {
    throw ServiceError.forbidden('Forbidden')
  }
}

export function assertStudent(actor: Actor) {
  if (actor.role !== 'student') {
    throw ServiceError.forbidden('Forbidden')
  }
}

export function assertPermission(actor: Actor, permission: string | string[]) {
  if (!hasPermission(actor.permissions, permission)) {
    throw ServiceError.forbidden('Forbidden')
  }
}

export function requireActorId(actor: Actor): number {
  const id = parseInt(actor.id)
  if (!Number.isFinite(id)) {
    throw ServiceError.unauthorized('Unauthorized')
  }
  return id
}
