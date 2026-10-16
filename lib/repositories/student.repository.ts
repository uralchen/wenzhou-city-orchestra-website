import { prisma } from '@/lib/db/prisma'
import type { Prisma } from '@prisma/client'

export const studentRepository = {
  findByUserId(userId: number) {
    return prisma.student.findUnique({ where: { id: userId } })
  },

  findById(id: number) {
    return prisma.student.findUnique({ where: { id } })
  },

  findByIdWithRelations(id: number) {
    return prisma.student.findUnique({
      where: { id },
      include: {
        leaveRequests: { orderBy: { createdAt: 'desc' }, take: 10 },
        rewardRecords: { orderBy: { date: 'desc' }, take: 10 },
        enrollments: {
          include: { course: { select: { name: true, category: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    })
  },

  findByStudentId(studentId: string) {
    return prisma.student.findUnique({ where: { studentId } })
  },

  findMany(where?: Prisma.StudentWhereInput, options?: { skip?: number; take?: number; select?: Prisma.StudentSelect }) {
    return prisma.student.findMany({
      where,
      skip: options?.skip,
      take: options?.take,
      select: options?.select,
      orderBy: { createdAt: 'desc' },
    })
  },

  count(where?: Prisma.StudentWhereInput) {
    return prisma.student.count({ where })
  },

  create(data: Prisma.StudentUncheckedCreateInput) {
    return prisma.student.create({ data })
  },

  update(id: number, data: Prisma.StudentUpdateInput) {
    return prisma.student.update({ where: { id }, data })
  },

  delete(id: number) {
    return prisma.student.delete({ where: { id } })
  },
}

export type StudentWhereInput = Prisma.StudentWhereInput
