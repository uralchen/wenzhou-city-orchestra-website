/**
 * 从 Excel「术科师生分配」导入教师/学生档案与 Enrollment（source=import）。
 * 用法: npx tsx scripts/import-major-roster.ts
 */
import * as XLSX from 'xlsx'
import path from 'path'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'
import { resolveSeedPassword } from './seed-password'

const prisma = new PrismaClient()
const xlsxPath = path.join(process.cwd(), 'data/seeds/course-fields.xlsx')
const TERM = '2026-fall'

function slugify(name: string) {
  return name.replace(/\s+/g, '')
}

async function ensureTeacher(name: string, instrument: string, passwordHash: string) {
  const teacherId = `T_${slugify(name)}`
  const existing = await prisma.teacher.findUnique({ where: { teacherId } })
  if (existing) {
    return prisma.teacher.update({
      where: { teacherId },
      data: { name, instrument, passwordHash },
    })
  }
  return prisma.teacher.create({
    data: {
      teacherId,
      name,
      idCardLast6: '000000',
      passwordHash,
      instrument,
      department: '术科',
      title: '专业教师',
      showOnSite: true,
    },
  })
}

async function ensureStudent(name: string, major: string, passwordHash: string) {
  const existing = await prisma.student.findFirst({ where: { name, major } })
  if (existing) {
    return prisma.student.update({
      where: { id: existing.id },
      data: { passwordHash, status: 'active' },
    })
  }
  // 生成稳定学号：ROSTER + hash
  const base = `R${Math.abs(hashCode(name + major)) % 100000}`.padStart(6, '0')
  let studentId = `2026${base}`
  let n = 0
  while (await prisma.student.findUnique({ where: { studentId } })) {
    n++
    studentId = `2026${base}${n}`
  }
  return prisma.student.create({
    data: {
      studentId,
      name,
      idCardLast6: '000000',
      passwordHash,
      major,
      level: 1,
      status: 'active',
      className: '2026秋',
      admissionYear: 2026,
    },
  })
}

function hashCode(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  return h
}

async function ensureMajorCourse(instrument: string, teacherId: number) {
  const name = `术科·${instrument}`
  let course = await prisma.course.findFirst({
    where: { name, category: '专业课', teacherId },
  })
  if (!course) {
    course = await prisma.course.findFirst({ where: { name, category: '专业课', teacherId: null } })
  }
  if (course) {
    return prisma.course.update({
      where: { id: course.id },
      data: {
        teacherId,
        instrument,
        teachFormat: 'one_to_one',
        enrolMode: 'assigned',
        subcategory: '主修',
        durationMinutes: 45,
        weeklyFrequency: 1,
        status: 'active',
      },
    })
  }
  return prisma.course.create({
    data: {
      name,
      category: '专业课',
      subcategory: '主修',
      instrument,
      teachFormat: 'one_to_one',
      enrolMode: 'assigned',
      level: 1,
      required: true,
      teacherId,
      durationMinutes: 45,
      weeklyFrequency: 1,
      status: 'active',
      currentStudents: 0,
    },
  })
}

async function ensureElectiveCourse(label: string, teacherId: number) {
  const name = label.includes('五选一') ? label : `${label}(五选一)`
  const instrument = label.replace('(五选一)', '')
  let course = await prisma.course.findFirst({ where: { name, category: '专业课' } })
  if (course) {
    return prisma.course.update({
      where: { id: course.id },
      data: {
        teacherId,
        instrument,
        subcategory: '五选一',
        teachFormat: 'group',
        enrolMode: 'elective',
        required: false,
        status: 'active',
        maxStudents: 20,
      },
    })
  }
  return prisma.course.create({
    data: {
      name,
      category: '专业课',
      subcategory: '五选一',
      instrument,
      teachFormat: 'group',
      enrolMode: 'elective',
      level: 1,
      required: false,
      teacherId,
      maxStudents: 20,
      currentStudents: 0,
      status: 'active',
    },
  })
}

async function main() {
  const passwordHash = await bcrypt.hash(resolveSeedPassword(), 10)
  const wb = XLSX.readFile(xlsxPath)
  const sheet = wb.Sheets['术科师生分配']
  if (!sheet) throw new Error('缺少工作表：术科师生分配')
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' })

  let teachers = 0
  let students = 0
  let enrollments = 0
  let skipped = 0

  for (const row of rows) {
    const instrument = String(row['乐器'] || '').trim()
    const teacherName = String(row['任课教师'] || '').trim()
    if (!instrument || !teacherName) {
      skipped++
      continue
    }

    const teacher = await ensureTeacher(teacherName, instrument, passwordHash)
    teachers++

    const isElective = instrument.includes('五选一')
    const course = isElective
      ? await ensureElectiveCourse(instrument, teacher.id)
      : await ensureMajorCourse(instrument.replace('(五选一)', ''), teacher.id)

    const studentNames: string[] = []
    for (let i = 1; i <= 8; i++) {
      const n = String(row[`学生${i}`] || '').trim()
      if (n) studentNames.push(n)
    }

    for (const studentName of studentNames) {
      const student = await ensureStudent(
        studentName,
        isElective ? `五选一/${instrument}` : instrument,
        passwordHash
      )
      students++
      const existing = await prisma.enrollment.findFirst({
        where: { studentId: student.id, courseId: course.id },
      })
      if (!existing) {
        await prisma.enrollment.create({
          data: {
            studentId: student.id,
            courseId: course.id,
            source: isElective ? 'elective' : 'import',
            term: TERM,
          },
        })
        await prisma.course.update({
          where: { id: course.id },
          data: { currentStudents: { increment: 1 } },
        })
        enrollments++
      }
    }

    await prisma.auditLog.create({
      data: {
        actorId: 0,
        action: 'roster_import',
        entity: 'Course',
        entityId: String(course.id),
        detail: JSON.stringify({
          term: TERM,
          instrument,
          teacher: teacherName,
          students: studentNames,
        }),
      },
    })
  }

  console.log(JSON.stringify({ ok: true, teachers, students, enrollments, skipped, term: TERM }, null, 2))
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
