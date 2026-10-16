import { logAudit } from '@/lib/audit'
import { prisma } from '@/lib/db/prisma'
import * as XLSX from 'xlsx'
import { assertScheduleAccess } from '@/lib/services/guards/schedule.guard'
import { requireActorId } from '@/lib/services/guards/actor.guard'
import type { Actor } from '@/lib/services/types'

export const scheduleExportService = {
  async exportExcel(actor: Actor, semester = '2025-spring') {
    assertScheduleAccess(actor)

    const schedules = await prisma.timetable.findMany({
      where: { semester },
      orderBy: [{ weekDay: 'asc' }, { period: 'asc' }],
    })

    let excelBuffer: Buffer

    if (schedules.length === 0) {
      const worksheet = XLSX.utils.aoa_to_sheet([['暂无课表数据']])
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, '课表')
      excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })
    } else {
      const weekDays = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日']
      const maxPeriod = Math.max(...schedules.map((s) => s.period), 0)
      const headers = ['时间/节次', ...weekDays]
      const data = [headers]

      for (let period = 1; period <= maxPeriod; period++) {
        const row = [period.toString()]
        for (let day = 1; day <= 7; day++) {
          const schedule = schedules.find((s) => s.weekDay === day && s.period === period)
          if (schedule) {
            const timeStr =
              schedule.startTime && schedule.endTime
                ? `${schedule.startTime}-${schedule.endTime}`
                : ''
            const courseInfo = [schedule.courseName, schedule.teacherName, schedule.room]
              .filter(Boolean)
              .join(' / ')
            row.push(`${timeStr}\n${courseInfo}`)
          } else {
            row.push('')
          }
        }
        data.push(row)
      }

      const worksheet = XLSX.utils.aoa_to_sheet(data)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, '课表')
      excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })
    }

    await logAudit(
      requireActorId(actor),
      'schedule_export',
      'Timetable',
      semester,
      `Exported ${schedules.length} schedule entries`
    )

    return {
      buffer: excelBuffer,
      contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      filename: `课表_${semester}.xlsx`,
    }
  },
}
