import { prisma } from '@/lib/db/prisma'
import type { Prisma } from '@prisma/client'

export const gradeUploadRepository = {
  findMany(where: Prisma.GradeUploadWhereInput) {
    return prisma.gradeUpload.findMany({ where, orderBy: { createdAt: 'desc' } })
  },

  create(data: Prisma.GradeUploadUncheckedCreateInput) {
    return prisma.gradeUpload.create({ data })
  },

  update(id: number, data: Prisma.GradeUploadUpdateInput) {
    return prisma.gradeUpload.update({ where: { id }, data })
  },

  batchUpdateApproval(
    ids: number[],
    data: Prisma.GradeUploadUpdateInput,
    auditData: Prisma.AuditLogUncheckedCreateInput
  ) {
    return prisma.$transaction(async (tx) => {
      const updates = []
      for (const id of ids) {
        updates.push(await tx.gradeUpload.update({ where: { id }, data }))
      }
      await tx.auditLog.create({ data: auditData })
      return updates
    })
  },
}
