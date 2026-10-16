import { logAudit } from '@/lib/audit'
import { courseRepository } from '@/lib/repositories/course.repository'
import { enrollmentRepository } from '@/lib/repositories/enrollment.repository'
import { studentRepository } from '@/lib/repositories/student.repository'
import { prisma } from '@/lib/db/prisma'
import { requireActorId } from '@/lib/services/guards/actor.guard'
import { assertTeacher } from '@/lib/services/guards/teacher.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'
import type { Course, Student } from '@prisma/client'

function filterAvailableCourses(student: Student, allCourses: Course[], enrolledCourseIds: number[]) {
  return allCourses.filter((course) => {
    if (enrolledCourseIds.includes(course.id)) return false
    if (course.autoEnroll) return false

    if (course.category === '理论课') {
      const exemptedLevels = student.exemptedLevels
        ? student.exemptedLevels.split(',').map(Number)
        : []
      if (exemptedLevels.includes(course.level)) return false
      if (student.level && course.level > student.level) return false
    }

    if (course.category === '通识课' || course.category === '音乐必修课') {
      if (student.level && course.level > student.level) return false
    }

    if (course.category === '专业课') {
      const hasOrchestraMajor =
        student.major?.includes('管弦乐') || student.minor?.includes('管弦乐')
      if (!hasOrchestraMajor && course.subcategory === '管弦乐') return false
    }

    if (course.maxStudents && course.currentStudents >= course.maxStudents) return false
    return true
  })
}

export const enrollmentService = {
  async listByStudent(actor: Actor) {
    const studentId = requireActorId(actor)
    return enrollmentRepository.findByStudentId(studentId)
  },

  async listAvailable(actor: Actor) {
    const studentId = requireActorId(actor)
    const student = await studentRepository.findById(studentId)
    if (!student) throw ServiceError.notFound('Student not found')

    const enrolled = await enrollmentRepository.findByStudentId(studentId)
    const enrolledCourseIds = enrolled.map((e) => e.courseId)
    const allCourses = await courseRepository.findMany()

    return filterAvailableCourses(student, allCourses, enrolledCourseIds)
  },

  async autoEnroll(actor: Actor) {
    const studentId = requireActorId(actor)
    const autoEnrollCourses = await courseRepository.findAutoEnroll()
    const enrollments = []

    for (const course of autoEnrollCourses) {
      const existing = await enrollmentRepository.findFirst({ studentId, courseId: course.id })
      if (existing) continue

      const enrollment = await enrollmentRepository.create({ studentId, courseId: course.id })
      await courseRepository.incrementStudents(course.id)
      enrollments.push(enrollment)
    }

    return { message: 'Auto enrollment completed', enrollments: enrollments.length }
  },

  async listAllWithRelations() {
    return enrollmentRepository.findManyWithRelations()
  },

  async listForTeacher(actor: Actor) {
    assertTeacher(actor)
    const teacherId = requireActorId(actor)
    const all = await enrollmentRepository.findManyWithRelations()
    return all.filter((e) => e.course?.teacherId === teacherId)
  },

  async approveFinalGrade(input: { studentId: number | string; courseId: number | string }) {
    const { studentId, courseId } = input
    if (!studentId || !courseId) {
      throw ServiceError.validation('Missing required fields', 400)
    }

    const enrollment = await enrollmentRepository.findFirst({
      studentId: parseInt(String(studentId)),
      courseId: parseInt(String(courseId)),
    })

    if (!enrollment) throw ServiceError.notFound('Enrollment not found')

    const full = await prisma.enrollment.findFirst({
      where: {
        studentId: parseInt(String(studentId)),
        courseId: parseInt(String(courseId)),
      },
      include: { student: true, course: true },
    })

    if (!full?.grade) throw ServiceError.validation('Grade not yet assigned', 400)

    return {
      message: '成绩审核完成',
      enrollment: {
        student: full.student.name,
        course: full.course.name,
        grade: full.grade,
      },
    }
  },
}
