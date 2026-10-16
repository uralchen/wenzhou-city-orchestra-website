import { logAudit } from '@/lib/audit'
import { notificationRepository } from '@/lib/repositories/notification.repository'
import { auditLogRepository } from '@/lib/repositories/audit-log.repository'
import { assertPermission, requireActorId } from '@/lib/services/guards/actor.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'
import type { Prisma } from '@prisma/client'

export const adminNoticeService = {
  async list(actor: Actor) {
    assertPermission(actor, 'notices:publish')
    const notices = await notificationRepository.findMany({})
    return {
      notices,
      total: notices.length,
      public: notices.filter((n) => n.category === 'public').length,
      student: notices.filter((n) => n.category === 'student').length,
      important: 0,
    }
  },

  async create(
    actor: Actor,
    input: {
      title: string
      content: string
      category: string
      department?: string
      imageUrl?: string
    }
  ) {
    assertPermission(actor, 'notices:publish')
    const { title, content, category, department, imageUrl } = input

    if (!title || !content || !category) {
      throw ServiceError.validation('Missing required fields', 400)
    }

    const notice = await notificationRepository.create({
      title,
      content,
      category,
      department: department || '',
      imageUrl: imageUrl || '',
    })

    await auditLogRepository.create({
      actorId: requireActorId(actor),
      action: 'notice_create',
      entity: 'Notification',
      entityId: notice.id.toString(),
      detail: JSON.stringify({ title, category, department }),
    })

    return notice
  },

  async update(actor: Actor, id: number, data: Prisma.NotificationUpdateInput) {
    assertPermission(actor, 'notices:publish')
    const updated = await notificationRepository.update(id, data)
    await auditLogRepository.create({
      actorId: requireActorId(actor),
      action: 'notice_update',
      entity: 'Notification',
      entityId: id.toString(),
      detail: JSON.stringify(data),
    })
    return updated
  },

  async remove(actor: Actor, id: number) {
    assertPermission(actor, 'notices:publish')
    const existing = await notificationRepository.findById(id)
    if (!existing) throw ServiceError.notFound('Notice not found')
    await notificationRepository.delete(id)
    await auditLogRepository.create({
      actorId: requireActorId(actor),
      action: 'notice_delete',
      entity: 'Notification',
      entityId: id.toString(),
      detail: JSON.stringify({ title: existing.title }),
    })
    return { saved: true }
  },

  async publishAction(actor: Actor, id: number, action: 'publish' | 'unpublish' | 'important') {
    assertPermission(actor, 'notices:publish')
    const notice = await notificationRepository.findById(id)
    if (!notice) throw ServiceError.notFound('Notice not found')

    await auditLogRepository.create({
      actorId: requireActorId(actor),
      action: `notice_${action}`,
      entity: 'Notification',
      entityId: id.toString(),
      detail: JSON.stringify({ title: notice.title }),
    })

    return notice
  },
}
