import { prisma } from '@/lib/db/prisma'
import type { Prisma } from '@prisma/client'

export const studentNoticeRepository = {
  findManyWithCount(params: {
    where: Prisma.StudentNoticeWhereInput
    skip: number
    take: number
  }) {
    return prisma.$transaction([
      prisma.studentNotice.findMany({
        where: params.where,
        skip: params.skip,
        take: params.take,
        orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
      }),
      prisma.studentNotice.count({ where: params.where }),
    ])
  },

  findById(id: number) {
    return prisma.studentNotice.findUnique({ where: { id } })
  },

  create(data: Prisma.StudentNoticeUncheckedCreateInput) {
    return prisma.studentNotice.create({ data })
  },

  update(id: number, data: Prisma.StudentNoticeUpdateInput) {
    return prisma.studentNotice.update({ where: { id }, data })
  },

  delete(id: number) {
    return prisma.studentNotice.delete({ where: { id } })
  },
}
