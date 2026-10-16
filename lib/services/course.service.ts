import { courseRepository } from '@/lib/repositories/course.repository'

export const courseService = {
  listAll() {
    return courseRepository.findAll()
  },
}
