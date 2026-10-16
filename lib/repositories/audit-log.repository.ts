import { prisma } from '@/lib/db/prisma'

export const auditLogRepository = {
  findRecent(limit = 200) {
    return prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    })
  },

  create(data: {
    actorId: number
    action: string
    entity: string
    entityId?: string
    detail?: string
    ip?: string
  }) {
    return prisma.auditLog.create({ data })
  },
}
