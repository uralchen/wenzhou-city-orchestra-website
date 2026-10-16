import { studentRepository } from '@/lib/repositories/student.repository'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

export const studentService = {
  async getOwnProfile(actor: Actor) {
    if (!actor.id) {
      throw ServiceError.unauthorized('Unauthorized')
    }

    const student = await studentRepository.findByUserId(parseInt(actor.id))
    if (!student) {
      throw ServiceError.notFound('Student not found')
    }

    return student
  },
}
