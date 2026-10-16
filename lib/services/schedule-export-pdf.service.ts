import puppeteer from 'puppeteer'
import { prisma } from '@/lib/db/prisma'
import { assertAcademicAccess } from '@/lib/services/guards/academic.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

export const scheduleExportPdfService = {
  async exportPdf(actor: Actor, semester: string) {
    assertAcademicAccess(actor)

    if (!semester) {
      throw ServiceError.validation('学期参数不能为空', 400)
    }

    const schedules = await prisma.timetable.findMany({
      where: { semester },
      orderBy: [{ weekDay: 'asc' }, { period: 'asc' }],
    })

    const htmlContent = generateScheduleHTML(schedules, semester)

    let browser
    try {
      browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
        ],
      })

      const page = await browser.newPage()
      await page.setContent(htmlContent, {
        waitUntil: 'networkidle0',
        timeout: 30000,
      })

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm',
        },
        timeout: 30000,
      })

      await browser.close()

      return {
        buffer: pdfBuffer,
        contentType: 'application/pdf',
        filename: `课表_${semester}.pdf`,
      }
    } catch (puppeteerError) {
      if (browser) {
        await browser.close().catch(() => {})
      }
      throw ServiceError.internal(
        puppeteerError instanceof Error ? puppeteerError.message : 'PDF生成失败'
      )
    }
  },
}

function generateScheduleHTML(schedules: any[], semester: string): string {
  const weekDays = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日']
  const maxPeriods = 9

  // 构建课表数据
  const scheduleData: (any | null)[][] = []
  for (let period = 1; period <= maxPeriods; period++) {
    const row: (any | null)[] = []
    for (let day = 1; day <= 7; day++) {
      const schedule = schedules.find(s => s.weekDay === day && s.period === period)
      row.push(schedule || null)
    }
    scheduleData.push(row)
  }

  const getTimeLabel = (period: number) => {
    const timeMap: Record<number, string> = {
      1: '08:00-08:45',
      2: '08:55-09:40',
      3: '10:00-10:45',
      4: '10:55-11:40',
      5: '13:30-14:15',
      6: '14:25-15:10',
      7: '15:30-16:15',
      8: '16:25-17:10',
      9: '18:30-20:30'
    }
    return timeMap[period] || `${period}节`
  }

  return `
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>课表 - ${semester}</title>
      <style>
        body {
          font-family: 'Microsoft YaHei', Arial, sans-serif;
          margin: 0;
          padding: 20px;
          background: white;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #f59e0b;
          padding-bottom: 20px;
        }
        .title {
          font-size: 28px;
          font-weight: bold;
          color: #92400e;
          margin-bottom: 10px;
        }
        .subtitle {
          font-size: 16px;
          color: #78716c;
        }
        .schedule-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        .schedule-table th,
        .schedule-table td {
          border: 1px solid #d1d5db;
          padding: 12px 8px;
          text-align: center;
          vertical-align: middle;
        }
        .schedule-table th {
          background-color: #f59e0b;
          color: white;
          font-weight: bold;
          font-size: 14px;
        }
        .time-cell {
          background-color: #fef3c7;
          font-weight: bold;
          font-size: 12px;
          width: 80px;
        }
        .course-cell {
          background-color: white;
          min-height: 60px;
          position: relative;
        }
        .course-content {
          font-size: 11px;
          line-height: 1.3;
        }
        .course-name {
          font-weight: bold;
          color: #1f2937;
          margin-bottom: 2px;
        }
        .course-teacher {
          color: #6b7280;
          font-size: 10px;
        }
        .course-room {
          color: #6b7280;
          font-size: 10px;
        }
        .empty-cell {
          background-color: #f9fafb;
          color: #9ca3af;
          font-size: 12px;
        }
        .footer {
          margin-top: 30px;
          text-align: center;
          font-size: 12px;
          color: #6b7280;
          border-top: 1px solid #e5e7eb;
          padding-top: 20px;
        }
        @media print {
          body { margin: 0; }
          .schedule-table { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="title">温州城交交响乐团</div>
        <div class="subtitle">${semester} 学期课表</div>
      </div>

      <table class="schedule-table">
        <thead>
          <tr>
            <th class="time-cell">时间/节次</th>
            ${weekDays.map(day => `<th>${day}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${scheduleData.map((row, periodIndex) => {
            const period = periodIndex + 1
            return `
              <tr>
                <td class="time-cell">
                  <div>第${period}节</div>
                  <div style="font-size: 10px; margin-top: 2px;">${getTimeLabel(period)}</div>
                </td>
                ${row.map((schedule, dayIndex) => {
                  if (schedule) {
                    return `
                      <td class="course-cell">
                        <div class="course-content">
                          <div class="course-name">${schedule.courseName}</div>
                          ${schedule.teacherName ? `<div class="course-teacher">教师：${schedule.teacherName}</div>` : ''}
                          ${schedule.room ? `<div class="course-room">教室：${schedule.room}</div>` : ''}
                        </div>
                      </td>
                    `
                  } else {
                    return `<td class="empty-cell">空</td>`
                  }
                }).join('')}
              </tr>
            `
          }).join('')}
        </tbody>
      </table>

      <div class="footer">
        <p>温州城交交响乐团课表管理系统</p>
        <p>生成时间：${new Date().toLocaleString('zh-CN')}</p>
      </div>
    </body>
    </html>
  `
}
