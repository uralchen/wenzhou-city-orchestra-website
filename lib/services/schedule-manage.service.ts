import { prisma } from '@/lib/db/prisma'
import { assertAcademicAccess } from '@/lib/services/guards/academic.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

export const scheduleManageService = {
  async getStatus(actor: Actor, semester: string) {
    assertAcademicAccess(actor)

    if (!semester) {
      throw ServiceError.validation('学期参数不能为空', 400)
    }

    const snapshots = await prisma.scheduleSnapshot.findMany({
      where: { semester },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { creator: { select: { name: true } } },
    })

    const officialSchedules = await prisma.officialSchedule.findMany({
      where: { semester },
      orderBy: { publishedAt: 'desc' },
      take: 5,
      include: { publisher: { select: { name: true } } },
    })

    const currentSchedules = await prisma.timetable.findMany({ where: { semester } })

    return {
      current: {
        count: currentSchedules.length,
        lastUpdated:
          currentSchedules.length > 0
            ? Math.max(...currentSchedules.map((s) => new Date(s.updatedAt).getTime()))
            : null,
      },
      snapshots: snapshots.map((s) => ({
        id: s.id,
        version: s.version,
        status: s.status,
        createdAt: s.createdAt,
        createdBy: s.creator?.name || '未知',
      })),
      official: officialSchedules.map((s) => ({
        id: s.id,
        version: s.version,
        status: s.status,
        publishedAt: s.publishedAt,
        publishedBy: s.publisher?.name || '未知',
      })),
    }
  },
}
