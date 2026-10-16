import { logAudit } from '@/lib/audit'
import { prisma } from '@/lib/db/prisma'
import { enrollmentRepository } from '@/lib/repositories/enrollment.repository'
import { studentRepository } from '@/lib/repositories/student.repository'
import { assertStudent, requireActorId } from '@/lib/services/guards/actor.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'
import type { Course, Student } from '@prisma/client'

const DAY_LABELS = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日']

function mapCategory(category: string): 'professional' | 'music_mandatory' | 'general' {
  if (category === '专业课' || category === '排练课' || category === '室内乐' || category === '合唱') {
    return 'professional'
  }
  if (category === '音乐必修课' || category === '理论课') {
    return 'music_mandatory'
  }
  return 'general'
}

function mapSubCategory(
  subcategory: string | null | undefined
): 'major' | 'minor' | 'elective-four' | 'elective-five' | undefined {
  if (!subcategory) return undefined
  if (subcategory.includes('主修')) return 'major'
  if (subcategory.includes('辅修')) return 'minor'
  if (subcategory.includes('五选一')) return 'elective-five'
  if (subcategory.includes('四选一')) return 'elective-four'
  return undefined
}

function toUiCourse(course: Course & { teacher?: { name: string } | null }, grade?: number | null) {
  return {
    id: course.id,
    code: String(course.id),
    name: course.name,
    category: mapCategory(course.category),
    subCategory: mapSubCategory(course.subcategory),
    direction: course.subcategory?.includes('管弦') ? 'strings' : undefined,
    level: course.level,
    required: course.required,
    teacher: course.teacher ? { name: course.teacher.name } : undefined,
    grade: grade ?? undefined,
  }
}

async function resolveStudent(actor: Actor): Promise<Student> {
  assertStudent(actor)
  if (actor.studentId) {
    const byCode = await studentRepository.findByStudentId(actor.studentId)
    if (byCode) return byCode
  }
  const byId = await studentRepository.findById(requireActorId(actor))
  if (!byId) throw ServiceError.notFound('学生档案不存在')
  return byId
}

async function isEnrolmentOpenForStudent(student: Student): Promise<boolean> {
  const now = new Date()
  const windows = await prisma.enrolmentWindow.findMany({
    where: {
      OR: [
        { scope: 'global' },
        { scope: `student:${student.studentId}` },
        { scope: `student:${student.id}` },
        ...(student.className ? [{ scope: `class:${student.className}` }] : []),
      ],
    },
    orderBy: { updatedAt: 'desc' },
  })

  if (windows.length === 0) return false

  const specific = windows.find(
    (w) =>
      w.scope.startsWith('student:') ||
      (student.className && w.scope === `class:${student.className}`)
  )
  const target = specific || windows.find((w) => w.scope === 'global')
  if (!target?.open) return false
  if (target.startAt && target.startAt > now) return false
  if (target.endAt && target.endAt < now) return false
  return true
}

async function getPushedCourseIds(studentId: number): Promise<number[] | null> {
  const now = new Date()
  const pushes = await prisma.pushAvailable.findMany({
    where: {
      studentId,
      OR: [{ validUntil: null }, { validUntil: { gte: now } }],
    },
    orderBy: { createdAt: 'desc' },
  })
  if (pushes.length === 0) return null

  const ids = new Set<number>()
  for (const push of pushes) {
    try {
      const parsed = JSON.parse(push.courseIds) as unknown
      if (Array.isArray(parsed)) {
        for (const id of parsed) {
          const n = Number(id)
          if (Number.isFinite(n)) ids.add(n)
        }
      }
    } catch {
      // ignore malformed push payload
    }
  }
  return Array.from(ids)
}

function isElectiveCourse(course: Course) {
  return (
    course.enrolMode === 'elective' ||
    (course.subcategory || '').includes('五选一')
  )
}

function filterAvailableCourses(
  _student: Student,
  allCourses: (Course & { teacher?: { name: string } | null })[],
  enrolledCourseIds: number[],
  pushedIds: number[] | null
) {
  return allCourses.filter((course) => {
    // 混合制：仅五选一/elective 可自选；术科与必修由教务分配
    if (!isElectiveCourse(course)) return false
    if (course.status && course.status !== 'active') return false
    if (enrolledCourseIds.includes(course.id)) return false
    if (course.autoEnroll) return false
    if (pushedIds && !pushedIds.includes(course.id)) return false
    if (course.maxStudents != null && course.currentStudents >= course.maxStudents) return false
    return true
  })
}

export const studentPortalService = {
  async getProfile(actor: Actor) {
    const student = await resolveStudent(actor)
    const enrolmentWindowOpen = await isEnrolmentOpenForStudent(student)
    return {
      studentId: student.studentId,
      name: student.name,
      majorDirection: student.major || '',
      level: student.level || 1,
      waivers: (student.exemptedLevels || '')
        .split(',')
        .filter(Boolean)
        .map((courseCode) => ({ courseCode })),
      enrolmentWindowOpen,
    }
  },

  async getEnrolled(actor: Actor) {
    const student = await resolveStudent(actor)
    const enrollments = await enrollmentRepository.findByStudentId(student.id)
    const grouped: Record<'professional' | 'music_mandatory' | 'general', ReturnType<typeof toUiCourse>[]> = {
      professional: [],
      music_mandatory: [],
      general: [],
    }

    for (const enrollment of enrollments) {
      const course = enrollment.course as Course & { teacher?: { name: string } | null }
      const ui = toUiCourse(course, enrollment.grade)
      grouped[ui.category].push(ui)
    }

    return grouped
  },

  async getAvailable(actor: Actor) {
    const student = await resolveStudent(actor)
    const enrolmentWindowOpen = await isEnrolmentOpenForStudent(student)
    const enrolled = await enrollmentRepository.findByStudentId(student.id)
    const enrolledCourseIds = enrolled.map((e) => e.courseId)
    const pushedIds = await getPushedCourseIds(student.id)
    const allCourses = await prisma.course.findMany({ include: { teacher: true } })
    const available = filterAvailableCourses(
      student,
      allCourses,
      enrolledCourseIds,
      pushedIds
    ).map((c) => toUiCourse(c))

    return {
      courses: available,
      available,
      enrolmentWindowOpen,
    }
  },

  async getEnrollPage(actor: Actor) {
    const [enrolled, available] = await Promise.all([
      this.getEnrolled(actor),
      this.getAvailable(actor),
    ])
    return {
      enrolled,
      available: available.available,
      enrolmentWindowOpen: available.enrolmentWindowOpen,
    }
  },

  async submitEnroll(actor: Actor, courseIds: number[]) {
    const student = await resolveStudent(actor)
    const enrolmentWindowOpen = await isEnrolmentOpenForStudent(student)
    if (!enrolmentWindowOpen) {
      throw ServiceError.validation('选课窗口未开放', 403)
    }

    const uniqueIds = Array.from(new Set(courseIds.map(Number).filter(Number.isFinite)))
    if (uniqueIds.length === 0) {
      throw ServiceError.validation('请选择课程', 400)
    }

    const pushedIds = await getPushedCourseIds(student.id)
    const created: number[] = []
    const skipped: { courseId: number; reason: string }[] = []

    // 五选一互斥：同组只能选 1 门
    if (uniqueIds.length > 1) {
      const courses = await prisma.course.findMany({ where: { id: { in: uniqueIds } } })
      const electives = courses.filter(isElectiveCourse)
      if (electives.length > 1) {
        throw ServiceError.validation('五选一课程只能选择一门', 400)
      }
    }

    const alreadyElective = await prisma.enrollment.findFirst({
      where: {
        studentId: student.id,
        course: { OR: [{ enrolMode: 'elective' }, { subcategory: { contains: '五选一' } }] },
      },
    })

    await prisma.$transaction(async (tx) => {
      for (const courseId of uniqueIds) {
        const course = await tx.course.findUnique({ where: { id: courseId } })
        if (!course) {
          skipped.push({ courseId, reason: '课程不存在' })
          continue
        }
        if (!isElectiveCourse(course)) {
          skipped.push({ courseId, reason: '该课程由教务分配，不可自选' })
          continue
        }
        if (alreadyElective) {
          skipped.push({ courseId, reason: '已选修一门五选一课程' })
          continue
        }
        if (pushedIds && !pushedIds.includes(courseId)) {
          skipped.push({ courseId, reason: '未推送给该学生' })
          continue
        }
        const existing = await tx.enrollment.findFirst({
          where: { studentId: student.id, courseId },
        })
        if (existing) {
          skipped.push({ courseId, reason: '已选过该课程' })
          continue
        }
        if (course.maxStudents != null && course.currentStudents >= course.maxStudents) {
          skipped.push({ courseId, reason: '课程已满' })
          continue
        }

        await tx.enrollment.create({
          data: { studentId: student.id, courseId, source: 'elective' },
        })
        await tx.course.update({
          where: { id: courseId },
          data: { currentStudents: { increment: 1 } },
        })
        created.push(courseId)
      }
    })

    if (created.length === 0) {
      throw ServiceError.validation(
        skipped[0]?.reason || '选课失败',
        400
      )
    }

    await logAudit(student.id, 'student_enroll', 'Enrollment', String(student.id), {
      courseIds: created,
      skipped,
    })

    return {
      saved: true,
      message: skipped.length
        ? `成功选课 ${created.length} 门，${skipped.length} 门未处理`
        : '选课成功',
      created,
      skipped,
    }
  },

  async getTimetable(actor: Actor) {
    const student = await resolveStudent(actor)
    const rows = await prisma.studentSchedule.findMany({
      where: { studentId: student.id },
      include: { timetable: true },
      orderBy: { createdAt: 'desc' },
    })

    const items = rows.map((row) => {
      const t = row.timetable
      const period = t.period
      const slot = period <= 4 ? '上午' : period <= 8 ? '下午' : '晚上'
      return {
        id: row.id,
        name: t.courseName,
        category: 'professional' as const,
        location: t.room || '',
        teacher: t.teacherName ? { name: t.teacherName } : undefined,
        schedule: {
          day: DAY_LABELS[t.weekDay] || `周${t.weekDay}`,
          period: slot,
        },
      }
    })

    return { items, courses: items }
  },
}
