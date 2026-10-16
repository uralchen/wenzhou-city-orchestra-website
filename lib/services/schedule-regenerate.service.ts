import { logAudit } from '@/lib/audit'
import { prisma } from '@/lib/db/prisma'
import { assertScheduleAccess } from '@/lib/services/guards/schedule.guard'
import { requireActorId } from '@/lib/services/guards/actor.guard'
import type { Actor } from '@/lib/services/types'

export const scheduleRegenerateService = {
  async regeneratePersonal(actor: Actor, semester = '2025-spring') {
    assertScheduleAccess(actor)

    const students = await prisma.student.findMany({ where: { status: 'active' } })
    const schedules = await prisma.timetable.findMany({ where: { semester } })

    let generatedCount = 0
    const errors: string[] = []

    for (const student of students) {
      try {
        await prisma.studentSchedule.deleteMany({ where: { studentId: student.id } })

        const studentSchedules = schedules.map((schedule) => ({
          studentId: student.id,
          timetableId: schedule.id,
          mandatory: true,
        }))

        if (studentSchedules.length > 0) {
          await prisma.studentSchedule.createMany({ data: studentSchedules })
          generatedCount++
        }
      } catch (error) {
        errors.push(`学生 ${student.name} (${student.studentId}) 个人课表生成失败: ${error}`)
      }
    }

    await logAudit(
      requireActorId(actor),
      'schedule_regenerate_personal',
      'StudentSchedule',
      generatedCount.toString(),
      JSON.stringify({
        semester,
        studentCount: students.length,
        generatedCount,
        errorCount: errors.length,
      })
    )

    return {
      report: {
        totalStudents: students.length,
        generatedCount,
        errorCount: errors.length,
        errors,
      },
    }
  },
}
