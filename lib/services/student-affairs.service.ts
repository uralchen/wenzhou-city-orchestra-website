import bcrypt from 'bcryptjs'
import { logAudit } from '@/lib/audit'
import { prisma } from '@/lib/db/prisma'
import { studentRepository } from '@/lib/repositories/student.repository'
import { studentNoticeRepository } from '@/lib/repositories/student-notice.repository'
import { assertStudentAffairsAccess } from '@/lib/services/guards/student-affairs.guard'
import { requireActorId } from '@/lib/services/guards/actor.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'
import type { Prisma } from '@prisma/client'

export const studentAffairsService = {
  async getDashboard(_actor: Actor) {
    assertStudentAffairsAccess(_actor)

    const [
      totalStudents,
      activeStudents,
      pendingLeaves,
      totalLeaves,
      recentRewards,
      recentNotices,
      recentLeaves,
      recentRewardRecords,
      recentNoticeList,
    ] = await prisma.$transaction([
      prisma.student.count(),
      prisma.student.count({ where: { status: 'active' } }),
      prisma.leaveRequest.count({ where: { status: 'pending' } }),
      prisma.leaveRequest.count(),
      prisma.rewardRecord.count(),
      prisma.studentNotice.count(),
      prisma.leaveRequest.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          student: { select: { name: true, studentId: true, className: true } },
        },
      }),
      prisma.rewardRecord.findMany({
        take: 5,
        orderBy: { date: 'desc' },
        include: {
          student: { select: { name: true, studentId: true, className: true } },
        },
      }),
      prisma.studentNotice.findMany({ take: 5, orderBy: { createdAt: 'desc' } }),
    ])

    return {
      stats: { totalStudents, activeStudents, pendingLeaves, totalLeaves, recentRewards, recentNotices },
      recentLeaves,
      recentRewardRecords,
      recentNoticeList,
    }
  },

  async listStudents(
    _actor: Actor,
    params: { page?: number; pageSize?: number; search?: string; status?: string }
  ) {
    assertStudentAffairsAccess(_actor)
    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 10
    const skip = (page - 1) * pageSize

    const where: Prisma.StudentWhereInput = {}
    if (params.search) {
      where.OR = [
        { name: { contains: params.search } },
        { studentId: { contains: params.search } },
        { major: { contains: params.search } },
        { className: { contains: params.search } },
      ]
    }
    if (params.status) where.status = params.status

    const [students, total] = await prisma.$transaction([
      studentRepository.findMany(where, {
        skip,
        take: pageSize,
        select: {
          id: true,
          studentId: true,
          name: true,
          gender: true,
          major: true,
          minor: true,
          className: true,
          admissionYear: true,
          status: true,
          photo: true,
          contactPhone: true,
          address: true,
          notes: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      studentRepository.count(where),
    ])

    return { students, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
  },

  async createStudent(actor: Actor, data: Record<string, unknown>) {
    assertStudentAffairsAccess(actor)
    const {
      studentId,
      name,
      idCardLast6,
      password,
      gender,
      major,
      minor,
      className,
      admissionYear,
      status,
      contactPhone,
      address,
      notes,
    } = data as Record<string, any>

    if (!studentId || !name || !idCardLast6 || !password) {
      throw ServiceError.validation('Missing required fields', 400)
    }

    const existing = await studentRepository.findByStudentId(String(studentId))
    if (existing) throw ServiceError.conflict('Student ID already exists')

    const passwordHash = await bcrypt.hash(String(password), 10)
    const student = await studentRepository.create({
      studentId: String(studentId),
      name: String(name),
      idCardLast6: String(idCardLast6),
      passwordHash,
      gender: gender as string | undefined,
      major: major as string | undefined,
      minor: minor as string | undefined,
      className: className as string | undefined,
      admissionYear: admissionYear ? parseInt(String(admissionYear)) : null,
      status: (status as string) || 'active',
      contactPhone: contactPhone as string | undefined,
      address: address as string | undefined,
      notes: notes as string | undefined,
    })

    await logAudit(
      requireActorId(actor),
      'student_create',
      'Student',
      student.id.toString(),
      JSON.stringify({ studentId, name })
    )

    return student
  },

  async getStudentDetail(_actor: Actor, id: number) {
    assertStudentAffairsAccess(_actor)
    const student = await studentRepository.findByIdWithRelations(id)
    if (!student) throw ServiceError.notFound('Student not found')
    const { passwordHash, ...studentData } = student
    return studentData
  },

  async updateStudent(actor: Actor, id: number, data: Record<string, unknown>) {
    assertStudentAffairsAccess(actor)
    const { password, ...updateData } = data as Record<string, any>
    if (password) {
      updateData.passwordHash = await bcrypt.hash(String(password), 10)
    }
    const student = await studentRepository.update(id, updateData)
    await logAudit(requireActorId(actor), 'student_update', 'Student', id.toString(), JSON.stringify(updateData))
    return student
  },

  async deleteStudent(actor: Actor, id: number) {
    assertStudentAffairsAccess(actor)

    const hasDeleteRole = ['dean', 'devops', 'student_affairs'].includes(actor.role)
    const hasDeletePermission = actor.permissions.includes('student_affairs:delete')
    if (!hasDeleteRole && !hasDeletePermission) {
      throw ServiceError.forbidden('Insufficient permissions')
    }

    const student = await studentRepository.findByIdWithRelations(id)
    if (!student) throw ServiceError.notFound('Student not found')

    if (
      student.enrollments.length > 0 ||
      student.leaveRequests.length > 0 ||
      student.rewardRecords.length > 0
    ) {
      throw ServiceError.validation(
        'Cannot delete student with associated records. Please archive instead.',
        400
      )
    }

    await studentRepository.delete(id)
    await logAudit(
      requireActorId(actor),
      'student_delete',
      'Student',
      id.toString(),
      JSON.stringify({ name: student.name, studentId: student.studentId })
    )
    return { saved: true }
  },
}

export const studentNoticeService = {
  async list(_actor: Actor, params: { page?: number; pageSize?: number; isPinned?: string | null }) {
    assertStudentAffairsAccess(_actor)
    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 10
    const skip = (page - 1) * pageSize

    const where: Prisma.StudentNoticeWhereInput = {}
    if (params.isPinned !== null && params.isPinned !== undefined && params.isPinned !== '') {
      where.isPinned = params.isPinned === 'true'
    }

    const [notices, total] = await studentNoticeRepository.findManyWithCount({
      where,
      skip,
      take: pageSize,
    })

    return { notices, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
  },

  async create(actor: Actor, input: { title: string; content: string; isPinned?: boolean }) {
    assertStudentAffairsAccess(actor)
    if (!input.title || !input.content) {
      throw ServiceError.validation('Missing required fields', 400)
    }

    const notice = await studentNoticeRepository.create({
      title: input.title,
      content: input.content,
      isPinned: input.isPinned ?? false,
      createdBy: requireActorId(actor),
    })

    await logAudit(
      requireActorId(actor),
      'student_notice_create',
      'StudentNotice',
      notice.id.toString(),
      JSON.stringify({ title: input.title })
    )

    return notice
  },

  async update(actor: Actor, id: number, data: Prisma.StudentNoticeUpdateInput) {
    assertStudentAffairsAccess(actor)
    const notice = await studentNoticeRepository.update(id, data)
    await logAudit(
      requireActorId(actor),
      'student_notice_update',
      'StudentNotice',
      id.toString(),
      JSON.stringify(data)
    )
    return notice
  },

  async remove(actor: Actor, id: number) {
    assertStudentAffairsAccess(actor)
    const existing = await studentNoticeRepository.findById(id)
    if (!existing) throw ServiceError.notFound('Notice not found')
    await studentNoticeRepository.delete(id)
    await logAudit(
      requireActorId(actor),
      'student_notice_delete',
      'StudentNotice',
      id.toString(),
      JSON.stringify({ title: existing.title })
    )
    return { saved: true }
  },
}
