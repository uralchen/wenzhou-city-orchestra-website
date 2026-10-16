import { logAudit } from '@/lib/audit'
import { prisma } from '@/lib/db/prisma'
import { gradeUploadRepository } from '@/lib/repositories/grade-upload.repository'
import { studentRepository } from '@/lib/repositories/student.repository'
import { assertPermission, assertTeacher, requireActorId } from '@/lib/services/guards/actor.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

type GradeUploadRow = {
  id: number
  studentId: number
  courseId: number
  teacherId: number
  type: string
  score: number | null
  uploaded: boolean
  uploadedAt: Date | null
  approved: boolean
  approvedBy: number | null
  approvedAt: Date | null
  comment: string | null
  createdAt: Date
  updatedAt: Date
}

function isRejected(g: GradeUploadRow) {
  return g.uploaded && !g.approved && g.approvedBy != null
}

function isPending(g: GradeUploadRow) {
  return g.uploaded && !g.approved && g.approvedBy == null
}

async function resolveStudentNumericId(actor: Actor): Promise<number> {
  if (actor.studentId) {
    const byCode = await studentRepository.findByStudentId(actor.studentId)
    if (byCode) return byCode.id
  }
  return requireActorId(actor)
}

async function enrichRows(rows: GradeUploadRow[]) {
  const studentIds = Array.from(new Set(rows.map((r) => r.studentId)))
  const courseIds = Array.from(new Set(rows.map((r) => r.courseId)))
  const teacherIds = Array.from(new Set(rows.map((r) => r.teacherId)))

  const [students, courses, teachers] = await Promise.all([
    prisma.student.findMany({
      where: { id: { in: studentIds } },
      select: { id: true, name: true, studentId: true },
    }),
    prisma.course.findMany({
      where: { id: { in: courseIds } },
      select: { id: true, name: true, category: true, level: true },
    }),
    prisma.teacher.findMany({
      where: { id: { in: teacherIds } },
      select: { id: true, name: true, teacherId: true },
    }),
  ])

  const studentMap = new Map(students.map((s) => [s.id, s]))
  const courseMap = new Map(courses.map((c) => [c.id, c]))
  const teacherMap = new Map(teachers.map((t) => [t.id, t]))

  return rows.map((g) => {
    const student = studentMap.get(g.studentId)
    const course = courseMap.get(g.courseId)
    const teacher = teacherMap.get(g.teacherId)
    return {
      ...g,
      student: {
        name: student?.name || '-',
        studentId: student?.studentId || String(g.studentId),
      },
      course: {
        name: course?.name || `课程#${g.courseId}`,
        code: String(g.courseId),
        category: course?.category,
        level: course?.level,
      },
      teacher: {
        name: teacher?.name || `教师#${g.teacherId}`,
        teacherId: teacher?.teacherId || String(g.teacherId),
      },
    }
  })
}

export const gradeService = {
  async submitUpload(
    actor: Actor,
    input: { studentId: number; courseId: number; score: number; type?: string }
  ) {
    assertTeacher(actor)
    const teacherId = requireActorId(actor)
    const { studentId, courseId, score, type } = input

    if (!studentId || !courseId || score === undefined) {
      throw ServiceError.validation('Missing required fields', 400)
    }
    if (score < 0 || score > 100) {
      throw ServiceError.validation('Score must be between 0 and 100', 400)
    }

    const existing = await prisma.gradeUpload.findFirst({
      where: {
        studentId: Number(studentId),
        courseId: Number(courseId),
        teacherId,
        type: type || 'final',
        uploaded: true,
        approved: false,
      },
      orderBy: { createdAt: 'desc' },
    })

    let upload
    if (existing && isRejected(existing as GradeUploadRow)) {
      upload = await gradeUploadRepository.update(existing.id, {
        score: Number(score),
        uploaded: true,
        uploadedAt: new Date(),
        approved: false,
        approvedBy: null,
        approvedAt: null,
        comment: null,
      })
    } else if (existing && isPending(existing as GradeUploadRow)) {
      upload = await gradeUploadRepository.update(existing.id, {
        score: Number(score),
        uploadedAt: new Date(),
      })
    } else {
      upload = await gradeUploadRepository.create({
        studentId: Number(studentId),
        courseId: Number(courseId),
        teacherId,
        type: type || 'final',
        score: Number(score),
        uploaded: true,
        uploadedAt: new Date(),
        approved: false,
      })
    }

    await logAudit(actor.id, 'grade_upload', 'GradeUpload', String(upload.id), {
      studentId,
      courseId,
      type: type || 'final',
      score,
    })

    return { upload }
  },

  async listByTeacher(actor: Actor) {
    assertTeacher(actor)
    return gradeUploadRepository.findMany({ teacherId: requireActorId(actor) })
  },

  async listPending(actor: Actor) {
    assertPermission(actor, 'grades:approve')
    const all = (await gradeUploadRepository.findMany({
      uploaded: true,
    })) as GradeUploadRow[]

    const pending = all.filter(isPending)
    const approved = all.filter((g) => g.approved)
    const rejected = all.filter(isRejected)

    const [pendingEnriched, approvedEnriched, rejectedEnriched] = await Promise.all([
      enrichRows(pending),
      enrichRows(approved),
      enrichRows(rejected),
    ])

    return {
      pending: pendingEnriched,
      approved: approvedEnriched,
      rejected: rejectedEnriched,
    }
  },

  async batchApprove(
    actor: Actor,
    input: { gradeUploadIds: number[]; approve: boolean; comment?: string }
  ) {
    assertPermission(actor, 'grades:approve')
    const actorId = requireActorId(actor)
    const { gradeUploadIds, approve, comment } = input

    if (!gradeUploadIds?.length) {
      throw ServiceError.validation('Invalid grade upload IDs', 400)
    }

    const result = await gradeUploadRepository.batchUpdateApproval(
      gradeUploadIds,
      approve
        ? {
            approved: true,
            approvedBy: actorId,
            approvedAt: new Date(),
            comment: comment ?? null,
          }
        : {
            approved: false,
            approvedBy: actorId,
            approvedAt: new Date(),
            comment: comment ?? '驳回',
          },
      {
        actorId,
        action: approve ? 'grade_approve' : 'grade_reject',
        entity: 'GradeUpload',
        entityId: gradeUploadIds.join(','),
        detail: JSON.stringify({
          gradeUploadIds,
          approve,
          comment,
          count: gradeUploadIds.length,
        }),
      }
    )

    if (approve) {
      for (const row of result) {
        await prisma.enrollment.updateMany({
          where: { studentId: row.studentId, courseId: row.courseId },
          data: { grade: row.score ?? undefined },
        })
      }
    }

    return {
      message: approve ? '成绩审核通过' : '成绩已拒绝',
      count: result.length,
    }
  },

  async getPublishedForStudent(actor: Actor) {
    const studentId = await resolveStudentNumericId(actor)
    const rows = (await gradeUploadRepository.findMany({
      studentId,
      uploaded: true,
      approved: true,
    })) as GradeUploadRow[]

    const enriched = await enrichRows(rows)
    const items = enriched.map((g) => ({
      id: g.id,
      name: g.course.name,
      level: g.course.level ?? '-',
      category: g.course.category || g.type,
      teacher: { name: g.teacher.name },
      grade: g.score,
      type: g.type,
      approved: true,
      courseName: g.course.name,
      score: g.score,
    }))

    return { items }
  },

  async exportStudentPdf(actor: Actor) {
    const published = await this.getPublishedForStudent(actor)
    const studentCode = actor.studentId || actor.id
    const lines = published.items.map(
      (item) => `- ${item.name}: ${item.grade ?? '-'}分（${item.type}）`
    )
    const content = `成绩单
学生: ${actor.name || ''}
学号: ${studentCode}
日期: ${new Date().toLocaleDateString('zh-CN')}

课程成绩:
${lines.length ? lines.join('\n') : '- 暂无已审核成绩'}

温州城交交响乐团学院`
    return { content, studentId: studentCode, filename: `成绩单_${studentCode}.pdf` }
  },
}
