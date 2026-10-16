import bcrypt from 'bcryptjs'
import { logAudit } from '@/lib/audit'
import { prisma } from '@/lib/db/prisma'
import * as XLSX from 'xlsx'
import mammoth from 'mammoth'
import path from 'path'
import { assertStudentAffairsAccess } from '@/lib/services/guards/student-affairs.guard'
import { requireActorId } from '@/lib/services/guards/actor.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'
function defaultImportPassword() {
  return process.env.SEED_PASSWORD || '123456'
}

const REQUIRED_COLUMNS = ['studentId', 'name'] as const
const OPTIONAL_COLUMNS = [
  'gender',
  'major',
  'className',
  'admissionYear',
  'contactPhone',
  'address',
] as const

type ColumnKey = (typeof REQUIRED_COLUMNS)[number] | (typeof OPTIONAL_COLUMNS)[number]

function parseStudentExcel(buffer: Buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' })
  const sheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[sheetName]
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as unknown[][]

  const results: Record<string, string>[] = []
  const errors: string[] = []
  let headerRow = -1
  const columnMap: Partial<Record<ColumnKey, number>> = {}

  for (let i = 0; i < data.length; i++) {
    const row = data[i]
    if (!row) continue
    for (let j = 0; j < row.length; j++) {
      const cell = String(row[j] || '').trim()
      if (cell.includes('学号') || cell.includes('学生编号')) {
        columnMap.studentId = j
        headerRow = i
      } else if (cell.includes('姓名') || cell.includes('学生姓名')) {
        columnMap.name = j
      } else if (cell.includes('性别')) columnMap.gender = j
      else if (cell.includes('专业') || cell.includes('主修')) columnMap.major = j
      else if (cell.includes('班级') || cell.includes('班别')) columnMap.className = j
      else if (cell.includes('入学年份') || cell.includes('年级')) columnMap.admissionYear = j
      else if (cell.includes('电话') || cell.includes('联系方式')) columnMap.contactPhone = j
      else if (cell.includes('地址')) columnMap.address = j
    }
    if (headerRow !== -1 && columnMap.studentId != null && columnMap.name != null) break
  }

  if (headerRow === -1 || columnMap.studentId == null || columnMap.name == null) {
    throw new Error('未找到有效表头，或缺少必要字段（学号、姓名）')
  }

  const matchedColumns = Object.keys(columnMap) as ColumnKey[]
  const missingOptional = OPTIONAL_COLUMNS.filter((c) => !(c in columnMap))

  for (let i = headerRow + 1; i < data.length; i++) {
    const row = data[i]
    if (!row) continue
    const studentId = String(row[columnMap.studentId!] || '').trim()
    const name = String(row[columnMap.name!] || '').trim()
    if (!studentId && !name) continue
    if (!studentId || !name) {
      errors.push(`第${i + 1}行：学号或姓名缺失`)
      continue
    }
    const get = (key: ColumnKey, fallback = '') =>
      columnMap[key] != null ? String(row[columnMap[key]!] || '').trim() : fallback
    results.push({
      studentId,
      name,
      gender: get('gender', '未知'),
      major: get('major', '未指定'),
      className: get('className', '未分班'),
      admissionYear: get('admissionYear', '2025'),
      contactPhone: get('contactPhone'),
      address: get('address'),
      status: 'active',
      notes: `批量导入 - 第${i + 1}行`,
      _row: String(i + 1),
    })
  }

  return { results, errors, matchedColumns, missingOptional }
}

async function parseStudentWord(buffer: Buffer) {
  const result = await mammoth.extractRawText({ buffer })
  const lines = result.value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  const results: Record<string, string>[] = []
  const errors: string[] = []
  for (const line of lines) {
    const match = line.match(/(\d+)\s+([^\s]+)\s+([男女])\s+([^\s]+)\s+([^\s]+)/)
    if (match) {
      results.push({
        studentId: match[1],
        name: match[2],
        gender: match[3],
        major: match[4],
        className: match[5],
        admissionYear: '2025',
        contactPhone: '',
        address: '',
        status: 'active',
        notes: 'Word文档导入',
      })
    }
  }
  return {
    results,
    errors,
    matchedColumns: ['studentId', 'name', 'gender', 'major', 'className'] as ColumnKey[],
    missingOptional: ['admissionYear', 'contactPhone', 'address'] as ColumnKey[],
  }
}

async function annotateDuplicates(rows: Record<string, string>[]) {
  const annotated = []
  for (const row of rows) {
    const existing = await prisma.student.findUnique({
      where: { studentId: row.studentId },
    })
    annotated.push({
      ...row,
      duplicate: Boolean(existing),
      existingName: existing?.name || null,
      missingFields: (['major', 'className', 'admissionYear'] as const).filter(
        (k) => !row[k] || row[k] === '未指定' || row[k] === '未分班'
      ),
    })
  }
  return annotated
}

async function generateCourseSuggestions(studentData: Record<string, string>) {
  const suggestions: {
    courseId: number
    courseName: string
    reason: string
    priority: string
  }[] = []
  try {
    const relatedCourses = await prisma.course.findMany({
      where: { OR: [{ name: { contains: studentData.major } }, { instrument: studentData.major }] },
      take: 5,
    })
    for (const course of relatedCourses) {
      suggestions.push({
        courseId: course.id,
        courseName: course.name,
        reason: '专业相关课程',
        priority: 'high',
      })
    }
  } catch (error) {
    console.error('Course suggestion generation error:', error)
  }
  return suggestions
}

export const studentUploadService = {
  async preview(actor: Actor, file: File) {
    assertStudentAffairsAccess(actor)
    if (!file) throw ServiceError.validation('请选择文件', 400)
    const fileExt = path.extname(file.name).toLowerCase()
    if (!['.xlsx', '.xls', '.docx'].includes(fileExt)) {
      throw ServiceError.validation('仅支持 .xlsx / .xls / .docx', 400)
    }
    if (file.size > 20 * 1024 * 1024) {
      throw ServiceError.validation('文件过大，最大 20MB', 400)
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const parsed =
      fileExt === '.docx' ? await parseStudentWord(buffer) : parseStudentExcel(buffer)
    const rows = await annotateDuplicates(parsed.results)

    return {
      mode: 'preview' as const,
      filename: file.name,
      matchedColumns: parsed.matchedColumns,
      missingOptional: parsed.missingOptional,
      parseErrors: parsed.errors,
      rows,
      summary: {
        total: rows.length,
        duplicates: rows.filter((r) => r.duplicate).length,
        missingRequiredRows: parsed.errors.length,
      },
      // 供确认导入使用（客户端回传）
      payload: rows.map(({ duplicate, existingName, missingFields, ...rest }) => rest),
    }
  },

  async confirm(actor: Actor, students: Record<string, string>[]) {
    assertStudentAffairsAccess(actor)
    if (!students?.length) throw ServiceError.validation('没有可导入的数据', 400)

    const passwordHash = await bcrypt.hash(defaultImportPassword(), 10)
    let created = 0
    let updated = 0
    let skipped = 0
    const failed: { studentId?: string; reason: string }[] = []
    const suggestions: unknown[] = []

    for (const studentData of students) {
      try {
        if (!studentData.studentId || !studentData.name) {
          skipped++
          failed.push({ studentId: studentData.studentId, reason: '学号或姓名为空' })
          continue
        }
        const existing = await prisma.student.findUnique({
          where: { studentId: studentData.studentId },
        })
        if (existing) {
          await prisma.student.update({
            where: { id: existing.id },
            data: {
              name: studentData.name,
              gender: studentData.gender || existing.gender,
              major: studentData.major || existing.major,
              className: studentData.className || existing.className,
              admissionYear: studentData.admissionYear
                ? parseInt(studentData.admissionYear)
                : existing.admissionYear,
              contactPhone: studentData.contactPhone || existing.contactPhone,
              address: studentData.address || existing.address,
              notes: studentData.notes || existing.notes,
            },
          })
          updated++
        } else {
          await prisma.student.create({
            data: {
              studentId: studentData.studentId,
              name: studentData.name,
              idCardLast6: '000000',
              passwordHash,
              gender: studentData.gender || null,
              major: studentData.major || null,
              className: studentData.className || null,
              admissionYear: studentData.admissionYear
                ? parseInt(studentData.admissionYear)
                : null,
              contactPhone: studentData.contactPhone || null,
              address: studentData.address || null,
              status: 'active',
              notes: studentData.notes || null,
              level: 1,
            },
          })
          created++
        }
        const courseSuggestions = await generateCourseSuggestions(studentData)
        if (courseSuggestions.length) {
          suggestions.push({
            studentId: studentData.studentId,
            studentName: studentData.name,
            suggestions: courseSuggestions,
          })
        }
      } catch (error) {
        failed.push({
          studentId: studentData.studentId,
          reason: error instanceof Error ? error.message : String(error),
        })
      }
    }

    await logAudit(
      requireActorId(actor),
      'student_upload_confirm',
      'Student',
      String(created + updated),
      JSON.stringify({ created, updated, skipped, failed: failed.length })
    )

    return {
      mode: 'confirm' as const,
      report: {
        success: created + updated,
        created,
        updated,
        skipped,
        failed: failed.length,
        failures: failed,
        suggestions,
      },
    }
  },

  /** @deprecated 兼容旧调用：默认走确认写入 */
  async uploadFile(actor: Actor, file: File) {
    const preview = await this.preview(actor, file)
    return this.confirm(actor, preview.payload as Record<string, string>[])
  },
}
