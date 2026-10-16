import { prisma } from '@/lib/db/prisma'
import type { Prisma } from '@prisma/client'

export const enrollmentRepository = {
  findByStudentId(studentId: number) {
    return prisma.enrollment.findMany({
      where: { studentId },
      include: { course: true },
    })
  },

  findFirst(where: Prisma.EnrollmentWhereInput) {
    return prisma.enrollment.findFirst({ where })
  },

  create(data: Prisma.EnrollmentUncheckedCreateInput) {
    return prisma.enrollment.create({ data })
  },

  findManyWithRelations(where?: Prisma.EnrollmentWhereInput) {
    return prisma.enrollment.findMany({
      where,
      include: {
        student: true,
        course: { include: { teacher: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
  },
}
