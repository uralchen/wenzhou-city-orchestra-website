import { logAudit } from '@/lib/audit'
import { sendInquiryNotification } from '@/lib/email/inquiry-notification'
import { ADMIN_ROLES, PERMISSIONS, hasPermission, hasRole } from '@/lib/permissions'
import { inquiryRepository } from '@/lib/repositories/inquiry.repository'
import { auditLogRepository } from '@/lib/repositories/audit-log.repository'
import { prisma } from '@/lib/db/prisma'
import { verifyTurnstile } from '@/lib/turnstile'
import { requireActorId } from '@/lib/services/guards/actor.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'
import type { InquiryCategory, InquirySource } from '@prisma/client'
import type { z } from 'zod'
import type {
  inquiryListQuerySchema,
  inquirySubmitBodySchema,
  inquiryUpdateBodySchema,
} from '@/lib/validators/inquiry'

type SubmitInput = z.infer<typeof inquirySubmitBodySchema>
type ListQuery = z.infer<typeof inquiryListQuerySchema>
type UpdateInput = z.infer<typeof inquiryUpdateBodySchema>

function assertInquiryAccess(actor: Actor, permission: string) {
  if (hasRole(actor.role, [...ADMIN_ROLES]) || hasPermission(actor.permissions, permission)) {
    return
  }
  throw ServiceError.forbidden('权限不足')
}

export const inquiryService = {
  async submit(input: SubmitInput, ip?: string) {
    await verifyTurnstile(input.turnstileToken, ip)

    const inquiry = await inquiryRepository.create({
      source: input.source as InquirySource,
      category: input.category as InquiryCategory,
      name: input.name.trim(),
      phone: input.phone?.trim() || null,
      email: input.email?.trim() || null,
      subject: input.subject?.trim() || null,
      message: input.message.trim(),
    })

    await logAudit(0, 'inquiry_create', 'Inquiry', inquiry.id, {
      source: inquiry.source,
      category: inquiry.category,
      name: inquiry.name,
    }, ip)

    await sendInquiryNotification(inquiry)

    return { id: inquiry.id, saved: true }
  },

  async submitLegacyApply(
    data: {
      name: string
      phone: string
      email?: string | null
      interestMajor: string
      message?: string | null
    },
    ip?: string
  ) {
    const messageParts = [
      `意向专业：${data.interestMajor}`,
      data.message?.trim() ? `备注：${data.message.trim()}` : null,
    ].filter(Boolean)

    return this.submit(
      {
        source: 'ACADEMY',
        category: 'ACADEMY_ADMISSION',
        name: data.name,
        phone: data.phone,
        email: data.email,
        subject: data.interestMajor,
        message: messageParts.join('\n'),
      },
      ip
    )
  },

  async list(actor: Actor, query: ListQuery) {
    assertInquiryAccess(actor, PERMISSIONS.INQUIRIES_VIEW)

    const skip = (query.page - 1) * query.pageSize
    const filters = {
      search: query.search,
      status: query.status,
      category: query.category,
      source: query.source,
      skip,
      take: query.pageSize,
    }

    const [items, total] = await Promise.all([
      inquiryRepository.findMany(filters),
      inquiryRepository.count(filters),
    ])

    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
    }
  },

  async get(actor: Actor, id: string) {
    assertInquiryAccess(actor, PERMISSIONS.INQUIRIES_VIEW)
    const inquiry = await inquiryRepository.findById(id)
    if (!inquiry) throw ServiceError.notFound('咨询不存在')
    return inquiry
  },

  async update(actor: Actor, id: string, input: UpdateInput, ip?: string) {
    assertInquiryAccess(actor, PERMISSIONS.INQUIRIES_UPDATE)

    const existing = await inquiryRepository.findById(id)
    if (!existing) throw ServiceError.notFound('咨询不存在')

    const actorId = requireActorId(actor)
    const data: Record<string, unknown> = {}

    if (input.notes !== undefined) {
      data.notes = input.notes
    }

    if (input.assignedToId !== undefined) {
      if (input.assignedToId === null) {
        data.assignedTo = { disconnect: true }
      } else {
        const user = await prisma.user.findUnique({ where: { id: input.assignedToId } })
        if (!user) throw ServiceError.validation('指定负责人不存在', 422)
        data.assignedTo = { connect: { id: input.assignedToId } }
      }
    }

    if (input.status !== undefined) {
      data.status = input.status
    }

    const updated = await inquiryRepository.update(id, data)

    if (input.assignedToId !== undefined && input.assignedToId !== existing.assignedToId) {
      await auditLogRepository.create({
        actorId,
        action: 'inquiry_assign',
        entity: 'Inquiry',
        entityId: id,
        detail: JSON.stringify({
          from: existing.assignedToId,
          to: input.assignedToId,
        }),
        ip,
      })
    }

    if (input.status !== undefined && input.status !== existing.status) {
      const action =
        input.status === 'ARCHIVED' ? 'inquiry_archive' : 'inquiry_status_change'
      await auditLogRepository.create({
        actorId,
        action,
        entity: 'Inquiry',
        entityId: id,
        detail: JSON.stringify({
          from: existing.status,
          to: input.status,
        }),
        ip,
      })
    }

    if (input.notes !== undefined && input.notes !== existing.notes) {
      await auditLogRepository.create({
        actorId,
        action: 'inquiry_notes_update',
        entity: 'Inquiry',
        entityId: id,
        detail: JSON.stringify({ notes: input.notes }),
        ip,
      })
    }

    return updated
  },

  async countPending() {
    return inquiryRepository.countNew()
  },
}
