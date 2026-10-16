import { prisma } from '@/lib/db/prisma'
import type { Prisma } from '@prisma/client'

export const notificationRepository = {
  findMany(params: { category?: string | null; limit?: number }) {
    const where: Prisma.NotificationWhereInput = params.category
      ? { category: params.category }
      : {}

    return prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: params.limit,
    })
  },

  create(data: Prisma.NotificationCreateInput) {
    return prisma.notification.create({ data })
  },

  markRead(id: number) {
    return prisma.notification.update({
      where: { id },
      data: { isRead: true },
    })
  },

  update(id: number, data: import('@prisma/client').Prisma.NotificationUpdateInput) {
    return prisma.notification.update({ where: { id }, data })
  },

  delete(id: number) {
    return prisma.notification.delete({ where: { id } })
  },

  findById(id: number) {
    return prisma.notification.findUnique({ where: { id } })
  },
}
