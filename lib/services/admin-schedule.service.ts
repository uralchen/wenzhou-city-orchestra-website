import { logAudit } from '@/lib/audit'
import { prisma } from '@/lib/db/prisma'
import { timetableRepository } from '@/lib/repositories/timetable.repository'
import { assertScheduleAccess } from '@/lib/services/guards/schedule.guard'
import { requireActorId } from '@/lib/services/guards/actor.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

export type ScheduleConflict = {
  type: 'teacher' | 'student' | 'slot'
  message: string
}

async function detectConflicts(input: {
  semester: string
  weekDay: number
  period: number
  teacherName?: string | null
  courseName?: string
  excludeId?: number
}): Promise<ScheduleConflict[]> {
  const conflicts: ScheduleConflict[] = []
  const sameSlot = await prisma.timetable.findMany({
    where: {
      semester: input.semester,
      weekDay: input.weekDay,
      period: input.period,
      ...(input.excludeId ? { id: { not: input.excludeId } } : {}),
    },
  })

  if (input.teacherName) {
    const teacherHits = sameSlot.filter(
      (s) => s.teacherName && s.teacherName === input.teacherName
    )
    for (const hit of teacherHits) {
      conflicts.push({
        type: 'teacher',
        message: `教师「${input.teacherName}」在该时段已有「${hit.courseName}」`,
      })
    }
  }

  if (input.courseName) {
    const enrollments = await prisma.enrollment.findMany({
      where: { course: { name: input.courseName } },
      select: { studentId: true, student: { select: { name: true, studentId: true } } },
      take: 200,
    })
    if (enrollments.length) {
      const studentIds = enrollments.map((e) => e.studentId)
      const otherSchedules = await prisma.studentSchedule.findMany({
        where: {
          studentId: { in: studentIds },
          timetable: {
            semester: input.semester,
            weekDay: input.weekDay,
            period: input.period,
            ...(input.excludeId ? { id: { not: input.excludeId } } : {}),
          },
        },
        include: {
          student: { select: { name: true, studentId: true } },
          timetable: { select: { courseName: true } },
        },
        take: 20,
      })
      for (const row of otherSchedules) {
        conflicts.push({
          type: 'student',
          message: `学生「${row.student.name}」在该时段已有「${row.timetable.courseName}」`,
        })
      }
    }
  }

  if (sameSlot.length && !input.teacherName) {
    conflicts.push({
      type: 'slot',
      message: `该时段已有 ${sameSlot.length} 门课（可并存，请确认场地）`,
    })
  }

  return conflicts
}

export const adminScheduleService = {
  async list(
    _actor: Actor,
    params: { semester?: string; weekDay?: string | null; period?: string | null }
  ) {
    assertScheduleAccess(_actor)
    const where: Record<string, unknown> = { semester: params.semester || '2025-2026' }
    if (params.weekDay) where.weekDay = parseInt(params.weekDay)
    if (params.period) where.period = parseInt(params.period)
    const schedules = await timetableRepository.findMany(where as any)
    return { schedules }
  },

  async checkConflicts(
    actor: Actor,
    input: {
      semester: string
      weekDay: number
      period: number
      teacherName?: string
      courseName?: string
      excludeId?: number
    }
  ) {
    assertScheduleAccess(actor)
    const conflicts = await detectConflicts(input)
    return { conflicts, hasConflicts: conflicts.length > 0 }
  },

  async create(
    actor: Actor,
    input: {
      semester: string
      weekDay: number
      period: number
      courseName: string
      teacherName?: string
      room?: string
      startTime?: string
      endTime?: string
      tags?: string[]
      force?: boolean
    }
  ) {
    assertScheduleAccess(actor)
    const { semester, weekDay, period, courseName, teacherName, room, startTime, endTime, tags } =
      input

    if (!semester || !weekDay || !period || !courseName) {
      throw ServiceError.validation(
        'Missing required fields: semester, weekDay, period, courseName',
        400
      )
    }

    const conflicts = await detectConflicts({
      semester,
      weekDay: Number(weekDay),
      period: Number(period),
      teacherName,
      courseName,
    })
    if (conflicts.length && !input.force) {
      return {
        needsConfirmation: true,
        conflicts,
        message: `发现 ${conflicts.length} 处潜在冲突，确认后可继续保存`,
      }
    }

    const newSchedule = await timetableRepository.create({
      semester,
      weekDay: Number(weekDay),
      period: Number(period),
      courseName,
      teacherName: teacherName || null,
      room: room || null,
      startTime: startTime || null,
      endTime: endTime || null,
      tags: tags && tags.length > 0 ? JSON.stringify(tags) : null,
      createdBy: requireActorId(actor),
    })

    return {
      message: conflicts.length
        ? `课程已添加（已忽略 ${conflicts.length} 条冲突警告）`
        : '课程添加成功',
      schedule: newSchedule,
      conflicts,
      changed: 1,
    }
  },

  async update(actor: Actor, id: number, data: Record<string, unknown>) {
    assertScheduleAccess(actor)
    const existing = await prisma.timetable.findUnique({ where: { id } })
    if (!existing) throw ServiceError.notFound('课表记录不存在')

    const weekDay = Number(data.weekDay ?? existing.weekDay)
    const period = Number(data.period ?? existing.period)
    const teacherName =
      (data.teacherName as string | undefined) ?? existing.teacherName ?? undefined
    const courseName =
      (data.courseName as string | undefined) ?? existing.courseName
    const force = Boolean(data.force)

    const conflicts = await detectConflicts({
      semester: existing.semester,
      weekDay,
      period,
      teacherName,
      courseName,
      excludeId: id,
    })
    if (conflicts.length && !force) {
      return {
        needsConfirmation: true,
        conflicts,
        message: `发现 ${conflicts.length} 处潜在冲突，确认后可继续保存`,
      }
    }

    const { force: _f, ...rest } = data
    const updated = await timetableRepository.update(id, rest as any)
    await logAudit(actor.id, 'schedule_update', 'Timetable', String(id), {
      ...rest,
      conflicts,
    })
    return {
      schedule: updated,
      conflicts,
      changed: 1,
      message: conflicts.length
        ? `已更新（忽略 ${conflicts.length} 条冲突警告）`
        : '更新成功',
    }
  },

  async remove(actor: Actor, id: number) {
    assertScheduleAccess(actor)
    await timetableRepository.delete(id)
    await logAudit(actor.id, 'schedule_delete', 'Timetable', String(id), {})
    return { saved: true }
  },
}
