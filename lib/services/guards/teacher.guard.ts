import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

export function assertTeacher(actor: Actor) {
  if (actor.role !== 'teacher') {
    throw ServiceError.forbidden('Forbidden')
  }
}
