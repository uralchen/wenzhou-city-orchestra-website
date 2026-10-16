import { logAudit } from '@/lib/audit'
import { leaveRequestRepository } from '@/lib/repositories/leave-request.repository'
import { studentRepository } from '@/lib/repositories/student.repository'
import { assertStudentAffairsAccess } from '@/lib/services/guards/student-affairs.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'
import type { Prisma } from '@prisma/client'

export const leaveRequestService = {
  async list(
    actor: Actor,
    params: { page?: number; pageSize?: number; status?: string; studentId?: string }
  ) {
    assertStudentAffairsAccess(actor)

    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 10
    const skip = (page - 1) * pageSize

    const where: Prisma.LeaveRequestWhereInput = {}
    if (params.status) where.status = params.status
    if (params.studentId) where.studentId = parseInt(params.studentId)

    const [leaves, total] = await leaveRequestRepository.findManyWithCount({
      where,
      skip,
      take: pageSize,
    })

    return {
      leaves,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    }
  },

  async create(
    actor: Actor,
    input: {
      studentId: number | string
      reason: string
      startDate: string
      endDate: string
      attachment?: string
    }
  ) {
    assertStudentAffairsAccess(actor)
    if (!actor.id) {
      throw ServiceError.unauthorized('Unauthorized')
    }

    const { studentId, reason, startDate, endDate, attachment } = input

    if (!studentId || !reason || !startDate || !endDate) {
      throw ServiceError.validation('Missing required fields', 400)
    }

    const start = new Date(startDate)
    const end = new Date(endDate)
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1

    if (days <= 0) {
      throw ServiceError.validation('Invalid date range', 400)
    }

    const student = await studentRepository.findById(parseInt(String(studentId)))
    if (!student) {
      throw ServiceError.notFound('Student not found')
    }

    const leaveRequest = await leaveRequestRepository.create({
      studentId: parseInt(String(studentId)),
      studentName: student.name,
      reason,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      days,
      attachment,
    })

    await logAudit(
      parseInt(actor.id),
      'leave_request_create',
      'LeaveRequest',
      leaveRequest.id.toString(),
      JSON.stringify({ studentId, reason, days })
    )

    return leaveRequest
  },

  async review(
    actor: Actor,
    id: number,
    input: { status: string; reviewNote?: string }
  ) {
    assertStudentAffairsAccess(actor)

    if (!input.status || !['approved', 'rejected'].includes(input.status)) {
      throw ServiceError.validation('Invalid status', 400)
    }

    const leaveRequest = await leaveRequestRepository.update(id, {
      status: input.status,
      reviewerId: parseInt(actor.id),
      reviewedAt: new Date(),
      reviewNote: input.reviewNote,
    })

    await logAudit(
      parseInt(actor.id),
      'leave_request_review',
      'LeaveRequest',
      id.toString(),
      JSON.stringify({ status: input.status, reviewNote: input.reviewNote })
    )

    return leaveRequest
  },

  async remove(actor: Actor, id: number) {
    assertStudentAffairsAccess(actor)

    const leaveRequest = await leaveRequestRepository.findById(id)
    if (!leaveRequest) throw ServiceError.notFound('Leave request not found')

    await leaveRequestRepository.delete(id)

    await logAudit(
      parseInt(actor.id),
      'leave_request_delete',
      'LeaveRequest',
      id.toString(),
      JSON.stringify({ studentName: leaveRequest.studentName })
    )

    return { saved: true }
  },
}
