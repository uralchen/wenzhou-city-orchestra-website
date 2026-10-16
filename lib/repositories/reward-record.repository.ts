import { prisma } from '@/lib/db/prisma'
import type { Prisma } from '@prisma/client'

export const rewardRecordRepository = {
  findManyWithCount(params: {
    where: Prisma.RewardRecordWhereInput
    skip: number
    take: number
  }) {
    return prisma.$transaction([
      prisma.rewardRecord.findMany({
        where: params.where,
        skip: params.skip,
        take: params.take,
        orderBy: { date: 'desc' },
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
      prisma.rewardRecord.count({ where: params.where }),
    ])
  },

  findById(id: number) {
    return prisma.rewardRecord.findUnique({ where: { id } })
  },

  create(data: Prisma.RewardRecordUncheckedCreateInput) {
    return prisma.rewardRecord.create({ data })
  },

  update(id: number, data: Prisma.RewardRecordUpdateInput) {
    return prisma.rewardRecord.update({ where: { id }, data })
  },

  delete(id: number) {
    return prisma.rewardRecord.delete({ where: { id } })
  },
}
