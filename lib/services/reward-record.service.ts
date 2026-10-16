import { logAudit } from '@/lib/audit'
import { rewardRecordRepository } from '@/lib/repositories/reward-record.repository'
import { studentRepository } from '@/lib/repositories/student.repository'
import { assertStudentAffairsAccess } from '@/lib/services/guards/student-affairs.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'
import type { Prisma } from '@prisma/client'

export const rewardRecordService = {
  async list(
    actor: Actor,
    params: { page?: number; pageSize?: number; type?: string; studentId?: string }
  ) {
    assertStudentAffairsAccess(actor)

    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 10
    const skip = (page - 1) * pageSize

    const where: Prisma.RewardRecordWhereInput = {}
    if (params.type) where.type = params.type
    if (params.studentId) where.studentId = parseInt(params.studentId)

    const [rewards, total] = await rewardRecordRepository.findManyWithCount({
      where,
      skip,
      take: pageSize,
    })

    return {
      rewards,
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
      type: string
      title: string
      description: string
      file?: string
      date: string
    }
  ) {
    assertStudentAffairsAccess(actor)

    const { studentId, type, title, description, file, date } = input

    if (!studentId || !type || !title || !description || !date) {
      throw ServiceError.validation('Missing required fields', 400)
    }

    if (!['reward', 'punishment'].includes(type)) {
      throw ServiceError.validation('Invalid type', 400)
    }

    const student = await studentRepository.findById(parseInt(String(studentId)))
    if (!student) {
      throw ServiceError.notFound('Student not found')
    }

    const rewardRecord = await rewardRecordRepository.create({
      studentId: parseInt(String(studentId)),
      studentName: student.name,
      type,
      title,
      description,
      file,
      date: new Date(date),
    })

    await logAudit(
      parseInt(actor.id),
      'reward_record_create',
      'RewardRecord',
      rewardRecord.id.toString(),
      JSON.stringify({ studentId, type, title })
    )

    return rewardRecord
  },

  async update(
    actor: Actor,
    id: number,
    input: Record<string, unknown> & { date?: string }
  ) {
    assertStudentAffairsAccess(actor)

    const { date, ...updateData } = input
    const data: Prisma.RewardRecordUpdateInput = { ...updateData }

    if (date) {
      data.date = new Date(date)
    }

    const rewardRecord = await rewardRecordRepository.update(id, data)

    await logAudit(
      parseInt(actor.id),
      'reward_record_update',
      'RewardRecord',
      id.toString(),
      JSON.stringify(updateData)
    )

    return rewardRecord
  },

  async remove(actor: Actor, id: number) {
    assertStudentAffairsAccess(actor)

    const rewardRecord = await rewardRecordRepository.findById(id)
    if (!rewardRecord) {
      throw ServiceError.notFound('Reward record not found')
    }

    await rewardRecordRepository.delete(id)

    await logAudit(
      parseInt(actor.id),
      'reward_record_delete',
      'RewardRecord',
      id.toString(),
      JSON.stringify({
        studentName: rewardRecord.studentName,
        title: rewardRecord.title,
      })
    )

    return { saved: true }
  },
}
