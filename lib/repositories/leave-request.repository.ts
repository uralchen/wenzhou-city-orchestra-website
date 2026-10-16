import { prisma } from '@/lib/db/prisma'
import type { Prisma } from '@prisma/client'

export const leaveRequestRepository = {
  findManyWithCount(params: {
    where: Prisma.LeaveRequestWhereInput
    skip: number
    take: number
  }) {
    return prisma.$transaction([
      prisma.leaveRequest.findMany({
        where: params.where,
        skip: params.skip,
        take: params.take,
        orderBy: { createdAt: 'desc' },
        include: {
          student: {
            select: {
              id: true,
              studentId: true,
              name: true,
              className: true,
              major: true,
            },
          },
        },
      }),
      prisma.leaveRequest.count({ where: params.where }),
    ])
  },

  findById(id: number) {
    return prisma.leaveRequest.findUnique({ where: { id } })
  },

  create(data: Prisma.LeaveRequestUncheckedCreateInput) {
    return prisma.leaveRequest.create({ data })
  },

  update(id: number, data: Prisma.LeaveRequestUpdateInput) {
    return prisma.leaveRequest.update({
      where: { id },
      data,
      include: {
        student: { select: { name: true, studentId: true } },
      },
    })
  },

  delete(id: number) {
    return prisma.leaveRequest.delete({ where: { id } })
  },
}
