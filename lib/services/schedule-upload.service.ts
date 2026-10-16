import { logAudit } from '@/lib/audit'
import { prisma } from '@/lib/db/prisma'
import * as XLSX from 'xlsx'
import mammoth from 'mammoth'
import { randomUUID } from 'crypto'
import path from 'path'
import { assertScheduleAccess } from '@/lib/services/guards/schedule.guard'
import { requireActorId } from '@/lib/services/guards/actor.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'
import { savePublicFile } from '@/lib/storage'

// 解析Excel文件
function parseExcel(buffer: Buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' })
  const sheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[sheetName]
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
  
  const results: any[] = []
  const errors: string[] = []
  
  // 查找表头行
  let headerRow = -1
  let timeCol = -1
  const dayCols: number[] = []
  
  for (let i = 0; i < data.length; i++) {
    const row = data[i] as any[]
    if (!row) continue
    
    // 查找包含"时间"或"节次"的列
    for (let j = 0; j < row.length; j++) {
      const cell = String(row[j] || '').trim()
      if (cell.includes('时间') || cell.includes('节次')) {
        timeCol = j
        headerRow = i
        break
      }
    }
    
    if (headerRow !== -1) break
  }
  
  if (headerRow === -1) {
    throw new Error('未找到表头行')
  }
  
  // 查找星期列
  const headerRowData = data[headerRow] as any[]
  for (let j = 0; j < headerRowData.length; j++) {
    const cell = String(headerRowData[j] || '').trim()
    if (cell.includes('星期一') || cell.includes('周一') || cell.includes('Mon')) {
      dayCols.push(j)
    } else if (cell.includes('星期二') || cell.includes('周二') || cell.includes('Tue')) {
      dayCols.push(j)
    } else if (cell.includes('星期三') || cell.includes('周三') || cell.includes('Wed')) {
      dayCols.push(j)
    } else if (cell.includes('星期四') || cell.includes('周四') || cell.includes('Thu')) {
      dayCols.push(j)
    } else if (cell.includes('星期五') || cell.includes('周五') || cell.includes('Fri')) {
      dayCols.push(j)
    } else if (cell.includes('星期六') || cell.includes('周六') || cell.includes('Sat')) {
      dayCols.push(j)
    } else if (cell.includes('星期日') || cell.includes('周日') || cell.includes('Sun')) {
      dayCols.push(j)
    }
  }
  
  // 解析数据行
  for (let i = headerRow + 1; i < data.length; i++) {
    const row = data[i] as any[]
    if (!row) continue
    
    const timeCell = String(row[timeCol] || '').trim()
    if (!timeCell) continue
    
    // 解析时间
    const timeMatch = timeCell.match(/(\d+):(\d+)/)
    const period = parseInt(timeCell.match(/\d+/)?.[0] || '0')
    
    if (period === 0) continue
    
    // 解析每一天的课程
    for (let dayIndex = 0; dayIndex < dayCols.length; dayIndex++) {
      const dayCol = dayCols[dayIndex]
      const courseCell = String(row[dayCol] || '').trim()
      
      if (!courseCell) continue
      
      try {
        // 解析课程信息：课程名/教师/教室
        const parts = courseCell.split(/[|/]/).map(p => p.trim()).filter(p => p)
        const courseName = parts[0] || ''
        const teacherName = parts[1] || ''
        const room = parts[2] || ''
        
        if (courseName) {
          results.push({
            weekDay: dayIndex + 1,
            period,
            startTime: timeMatch ? `${timeMatch[1].padStart(2, '0')}:${timeMatch[2].padStart(2, '0')}` : null,
            endTime: timeMatch ? `${(parseInt(timeMatch[1]) + 1).toString().padStart(2, '0')}:${timeMatch[2].padStart(2, '0')}` : null,
            courseName,
            teacherName,
            room,
            originalCell: courseCell
          })
        }
      } catch (error) {
        errors.push(`第${i+1}行第${dayCol+1}列解析失败: ${courseCell}`)
      }
    }
  }
  
  return { results, errors }
}

// 解析Word文件
async function parseWord(buffer: Buffer) {
  const result = await mammoth.extractRawText({ buffer })
  const text = result.value
  
  const results: any[] = []
  const errors: string[] = []
  
  // 简单的文本解析逻辑（实际应用中可能需要更复杂的解析）
  const lines = text.split('\n').map(line => line.trim()).filter(line => line)
  
  for (const line of lines) {
    // 尝试匹配课程信息
    const match = line.match(/(\d+)\s*[|/]\s*([^|/]+)\s*[|/]\s*([^|/]+)\s*[|/]\s*(.+)/)
    if (match) {
      results.push({
        weekDay: 1, // 默认星期一，需要人工核验
        period: parseInt(match[1]),
        courseName: match[2].trim(),
        teacherName: match[3].trim(),
        room: match[4].trim(),
        originalCell: line
      })
    }
  }
  
  return { results, errors }
}

export const scheduleUploadService = {
  async uploadFile(actor: Actor, file: File, semester = '2025-spring') {
    assertScheduleAccess(actor)

    if (!file) {
      throw ServiceError.validation('No file uploaded', 400)
    }

    const allowedTypes = ['.xlsx', '.xls', '.docx', '.pdf']
    const fileExt = path.extname(file.name).toLowerCase()
    if (!allowedTypes.includes(fileExt)) {
      throw ServiceError.validation('Invalid file type', 400)
    }

    if (file.size > 20 * 1024 * 1024) {
      throw ServiceError.validation('File too large', 400)
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const stored = await savePublicFile({
      buffer,
      filename: `${randomUUID()}-${file.name}`,
      folder: 'schedule',
      contentType: file.type || undefined,
    })
    const filename = stored.key.split('/').pop() || file.name

    let parseResult: { results: any[]; errors: string[] }
    if (fileExt === '.xlsx' || fileExt === '.xls') {
      parseResult = parseExcel(buffer)
    } else if (fileExt === '.docx') {
      parseResult = await parseWord(buffer)
    } else {
      throw ServiceError.validation('PDF parsing not implemented yet', 400)
    }

    const { results, errors } = parseResult

    const savedRecords: any[] = []
    const failedRecords: any[] = []

    for (const item of results) {
      try {
        const record = await prisma.timetable.create({
          data: {
            semester,
            weekDay: item.weekDay,
            period: item.period,
            startTime: item.startTime,
            endTime: item.endTime,
            courseName: item.courseName,
            teacherName: item.teacherName,
            room: item.room,
            createdBy: requireActorId(actor),
          },
        })
        savedRecords.push(record)
      } catch (error) {
        failedRecords.push({ item, error: String(error) })
      }
    }

    await logAudit(
      requireActorId(actor),
      'schedule_upload',
      'Timetable',
      savedRecords.length.toString(),
      JSON.stringify({
        filename,
        semester,
        successCount: savedRecords.length,
        failedCount: failedRecords.length,
      })
    )

    return {
      report: {
        success: savedRecords.length,
        failed: failedRecords.length,
        manualReview: errors,
        filename: stored.url,
      },
      errors: failedRecords.map((r) => r.error),
    }
  },
}
