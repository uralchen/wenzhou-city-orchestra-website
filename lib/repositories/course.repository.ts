import { prisma } from '@/lib/db/prisma'
import type { Prisma } from '@prisma/client'

export const courseRepository = {
  findAll(includeTeacher = false) {
    return prisma.course.findMany({
      include: includeTeacher ? { teacher: true } : undefined,
      orderBy: { name: 'asc' },
    })
  },

  findMany(where?: Prisma.CourseWhereInput) {
    return prisma.course.findMany({
      where,
      include: { teacher: true },
    })
  },

  findById(id: number) {
    return prisma.course.findUnique({ where: { id }, include: { teacher: true } })
  },

  findAutoEnroll() {
    return prisma.course.findMany({ where: { autoEnroll: true } })
  },

  update(id: number, data: Prisma.CourseUpdateInput) {
    return prisma.course.update({ where: { id }, data })
  },

  incrementStudents(id: number) {
    return prisma.course.update({
      where: { id },
      data: { currentStudents: { increment: 1 } },
    })
  },
}
