import { studentRepository } from '@/lib/repositories/student.repository'
import type { Actor } from '@/lib/services/types'

export const studentsApiService = {
  async listAuthenticated(_actor: Actor) {
    return studentRepository.findMany()
  },
}
