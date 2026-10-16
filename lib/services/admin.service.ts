import { auditLogRepository } from '@/lib/repositories/audit-log.repository'
import { roleRepository } from '@/lib/repositories/role.repository'
import { studentRepository } from '@/lib/repositories/student.repository'
import { courseRepository } from '@/lib/repositories/course.repository'
import { inquiryRepository } from '@/lib/repositories/inquiry.repository'
import { prisma } from '@/lib/db/prisma'
import { assertAcademicAccess } from '@/lib/services/guards/academic.guard'
import { requireActorId } from '@/lib/services/guards/actor.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

export const adminAuditService = {
  listRecent(limit = 200) {
    return auditLogRepository.findRecent(limit).then((items) => ({ items }))
  },
}

export const adminPermissionService = {
  listRoles() {
    return roleRepository.findAllWithPermissions().then((roles) => ({ roles }))
  },
}

export const adminStudentService = {
  async list(_actor: Actor) {
    assertAcademicAccess(_actor)
    const items = await studentRepository.findMany()
    return { items }
  },
}

export const adminDashboardService = {
  async getSummary(_actor: Actor) {
    assertAcademicAccess(_actor)

    const [totalTeachers, totalStudents, totalCourses, pendingApplications] = await Promise.all([
      prisma.teacher.count(),
      prisma.student.count(),
      prisma.course.count(),
      inquiryRepository.countNew(),
    ])

    return {
      enrolmentOpen: true,
      pendingGrades: 15,
      pendingApplications,
      todayCourses: 12,
      totalTeachers,
      totalStudents,
      totalCourses,
      recentActivities: [
        { action: '审核成绩', user: '张老师', course: '小提琴主修', time: '2小时前', type: 'grade' },
        { action: '分配课程', user: '李老师', course: '乐团排练', time: '昨天', type: 'course' },
        { action: '发布公告', user: '教务处', course: '选课通知', time: '3天前', type: 'notice' },
      ],
    }
  },
}

export const adminCourseService = {
  async list(_actor: Actor) {
    assertAcademicAccess(_actor)
    const items = await prisma.course.findMany({
      orderBy: { createdAt: 'desc' },
      include: { teacher: { select: { id: true, name: true } } },
    })
    return { items }
  },

  async create(
    actor: Actor,
    input: {
      name: string
      category: string
      subcategory?: string | null
      level?: number
      required?: boolean
      autoEnroll?: boolean
      maxStudents?: number | null
      teacherId?: number | null
      code?: string | null
      instrument?: string | null
      teachFormat?: string | null
      enrolMode?: string
      durationMinutes?: number | null
      weeklyFrequency?: number | null
      roomHint?: string | null
      status?: string
    }
  ) {
    assertAcademicAccess(actor)
    if (!input.name?.trim() || !input.category?.trim()) {
      throw ServiceError.validation('课程名称与类别必填', 400)
    }
    const course = await prisma.course.create({
      data: {
        name: input.name.trim(),
        category: input.category.trim(),
        subcategory: input.subcategory || null,
        level: input.level ?? 1,
        required: input.required ?? true,
        autoEnroll: input.autoEnroll ?? false,
        maxStudents: input.maxStudents ?? null,
        teacherId: input.teacherId ?? null,
        code: input.code || null,
        instrument: input.instrument || null,
        teachFormat: input.teachFormat || null,
        enrolMode: input.enrolMode || 'assigned',
        durationMinutes: input.durationMinutes ?? null,
        weeklyFrequency: input.weeklyFrequency ?? null,
        roomHint: input.roomHint || null,
        status: input.status || 'active',
        currentStudents: 0,
      },
      include: { teacher: { select: { id: true, name: true } } },
    })
    await auditLogRepository.create({
      actorId: requireActorId(actor),
      action: 'course_create',
      entity: 'Course',
      entityId: String(course.id),
      detail: JSON.stringify({ name: course.name, enrolMode: course.enrolMode }),
    })
    return { course }
  },

  async update(
    actor: Actor,
    id: number,
    input: Record<string, unknown>
  ) {
    assertAcademicAccess(actor)
    const existing = await prisma.course.findUnique({ where: { id } })
    if (!existing) throw ServiceError.notFound('课程不存在')

    const allowed = [
      'name', 'category', 'subcategory', 'level', 'required', 'autoEnroll',
      'maxStudents', 'teacherId', 'code', 'instrument', 'teachFormat',
      'enrolMode', 'durationMinutes', 'weeklyFrequency', 'roomHint', 'status',
    ] as const
    const data: Record<string, unknown> = {}
    for (const key of allowed) {
      if (key in input) data[key] = input[key]
    }
    const course = await prisma.course.update({
      where: { id },
      data,
      include: { teacher: { select: { id: true, name: true } } },
    })
    await auditLogRepository.create({
      actorId: requireActorId(actor),
      action: 'course_update',
      entity: 'Course',
      entityId: String(id),
      detail: JSON.stringify(data),
    })
    return { course }
  },

  async unassignTeacher(actor: Actor, courseId: number) {
    assertAcademicAccess(actor)

    const course = await courseRepository.findById(courseId)
    if (!course) throw ServiceError.notFound('课程不存在')
    if (!course.teacherId) throw ServiceError.validation('课程未分配给任何教师', 400)

    const updated = await courseRepository.update(courseId, { teacher: { disconnect: true } })

    await auditLogRepository.create({
      actorId: requireActorId(actor),
      action: 'UNASSIGN_COURSE',
      entity: 'Course',
      entityId: String(courseId),
      detail: `取消课程 ${course.name} 的教师分配`,
    })

    return { message: '取消课程分配成功', course: updated }
  },
}

export const adminMockService = {
  async getExamPeriods() {
    return { periods: [{ id: 1, name: '2025春季期末考试', start: '2025-06-01', end: '2025-06-15' }] }
  },

  async getEnrolmentWindow() {
    const global = await prisma.enrolmentWindow.findFirst({
      where: { scope: 'global' },
      orderBy: { updatedAt: 'desc' },
    })
    return {
      open: global?.open ?? false,
      start: global?.startAt ?? null,
      end: global?.endAt ?? null,
    }
  },

  async getEnrolmentWindows() {
    const windows = await prisma.enrolmentWindow.findMany({
      orderBy: { createdAt: 'desc' },
    })
    const global = windows.find((window) => window.scope === 'global')
    return {
      windows,
      globalStatus: global?.open ?? false,
    }
  },

  async setEnrolmentWindow(
    actor: Actor,
    input: {
      scope: string
      open: boolean
      startAt?: string | null
      endAt?: string | null
    }
  ) {
    assertAcademicAccess(actor)
    const scope = (input.scope || 'global').trim()
    if (!scope) throw ServiceError.validation('scope 不能为空', 400)

    const startAt = input.startAt ? new Date(input.startAt) : null
    const endAt = input.endAt ? new Date(input.endAt) : null
    const createdBy = requireActorId(actor)

    const existing = await prisma.enrolmentWindow.findFirst({
      where: { scope },
      orderBy: { updatedAt: 'desc' },
    })

    const window = existing
      ? await prisma.enrolmentWindow.update({
          where: { id: existing.id },
          data: { open: Boolean(input.open), startAt, endAt, createdBy },
        })
      : await prisma.enrolmentWindow.create({
          data: {
            scope,
            open: Boolean(input.open),
            startAt,
            endAt,
            createdBy,
          },
        })

    await auditLogRepository.create({
      actorId: createdBy,
      action: 'enrolment_window_set',
      entity: 'EnrolmentWindow',
      entityId: String(window.id),
      detail: JSON.stringify({ scope, open: window.open }),
    })

    return { window, message: '选课窗口已更新' }
  },

  async getPushAvailable() {
    const [students, courses, pushHistory] = await Promise.all([
      prisma.student.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          studentId: true,
          name: true,
          major: true,
          level: true,
        },
      }),
      prisma.course.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          category: true,
          level: true,
          maxStudents: true,
          currentStudents: true,
        },
      }),
      prisma.pushAvailable.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
    ])

    return {
      students,
      courses: courses.map((course) => ({
        id: course.id,
        name: course.name,
        code: String(course.id),
        type: course.category,
        level: course.level,
        maxStudents: course.maxStudents ?? 0,
        currentStudents: course.currentStudents,
      })),
      pushHistory,
    }
  },

  async pushAvailable(
    actor: Actor,
    input: {
      studentIds: number[]
      courseIds: number[]
      validUntil?: string | null
    }
  ) {
    assertAcademicAccess(actor)
    const studentIds = Array.from(
      new Set((input.studentIds || []).map(Number).filter(Number.isFinite))
    )
    const courseIds = Array.from(
      new Set((input.courseIds || []).map(Number).filter(Number.isFinite))
    )
    if (!studentIds.length) throw ServiceError.validation('请选择学生', 400)
    if (!courseIds.length) throw ServiceError.validation('请选择课程', 400)

    const validUntil = input.validUntil ? new Date(input.validUntil) : null
    const createdBy = requireActorId(actor)
    const courseIdsJson = JSON.stringify(courseIds)

    const created = await prisma.$transaction(
      studentIds.map((studentId) =>
        prisma.pushAvailable.create({
          data: {
            studentId,
            courseIds: courseIdsJson,
            validUntil,
            createdBy,
          },
        })
      )
    )

    await auditLogRepository.create({
      actorId: createdBy,
      action: 'push_available',
      entity: 'PushAvailable',
      entityId: created.map((c) => c.id).join(','),
      detail: JSON.stringify({ studentIds, courseIds, count: created.length }),
    })

    return { message: '课程推送成功', count: created.length, items: created }
  },
}
