import bcrypt from 'bcryptjs'
import { logAudit } from '@/lib/audit'
import { prisma } from '@/lib/db/prisma'
import { roleRepository } from '@/lib/repositories/role.repository'
import { teacherRepository } from '@/lib/repositories/teacher.repository'
import { auditLogRepository } from '@/lib/repositories/audit-log.repository'
import { assertAcademicAccess } from '@/lib/services/guards/academic.guard'
import { assertPermission } from '@/lib/services/guards/actor.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

export function parseTags(input?: string | string[]): string {
  if (!input) return ''
  if (Array.isArray(input)) return input.join(',')
  return input
}

export function mapTeacherResponse<T extends { tags?: string | null }>(teacher: T) {
  return {
    ...teacher,
    tags: teacher.tags ? teacher.tags.split(',').filter(Boolean) : [],
  }
}

export type TeacherUpsertInput = {
  teacherId?: string
  name?: string
  title?: string | null
  department?: string | null
  instrument?: string | null
  bio?: string | null
  photo?: string | null
  showOnSite?: boolean | string
  tags?: string | string[]
  idCardLast6?: string
  password?: string
}

export const teacherService = {
  async list(
    actor: Actor,
    params: { q?: string; page?: number; pageSize?: number }
  ) {
    assertAcademicAccess(actor)

    const q = params.q?.trim() || ''
    const page = params.page ?? 1
    const pageSize = Math.min(100, params.pageSize ?? 20)

    const where = q
      ? {
          OR: [
            { name: { contains: q } },
            { teacherId: { contains: q } },
            { instrument: { contains: q } },
          ],
        }
      : {}

    const total = await teacherRepository.count(where)
    const items = await teacherRepository.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
    })

    return {
      items: items.map(mapTeacherResponse),
      total,
    }
  },

  async create(actor: Actor, input: TeacherUpsertInput) {
    assertAcademicAccess(actor)

    const { teacherId, name } = input
    if (!teacherId || !name) {
      throw ServiceError.validation('teacherId and name are required', 400)
    }

    const exists = await teacherRepository.findByTeacherId(teacherId)
    if (exists) {
      throw ServiceError.conflict('TeacherId already exists')
    }

    const passwordHash = await bcrypt.hash(input.password || '123456', 10)

    const created = await teacherRepository.create({
      teacherId,
      name,
      title: input.title || null,
      department: input.department || null,
      instrument: input.instrument || null,
      bio: input.bio || null,
      photo: input.photo || null,
      showOnSite: input.showOnSite === 'true' || input.showOnSite === true,
      tags: parseTags(input.tags),
      idCardLast6: input.idCardLast6 || '000000',
      passwordHash,
    })

    await logAudit(actor.id, 'teacher_create', 'Teacher', String(created.id), {
      teacherId,
      name,
    })

    return mapTeacherResponse(created)
  },

  async update(actor: Actor, id: number, input: TeacherUpsertInput) {
    assertAcademicAccess(actor)

    const updated = await teacherRepository.update(id, {
      teacherId: input.teacherId || undefined,
      name: input.name || undefined,
      title: input.title ?? undefined,
      department: input.department ?? undefined,
      instrument: input.instrument ?? undefined,
      bio: input.bio ?? undefined,
      photo: input.photo ?? undefined,
      showOnSite:
        typeof input.showOnSite !== 'undefined'
          ? input.showOnSite === 'true' || input.showOnSite === true
          : undefined,
      tags: typeof input.tags !== 'undefined' ? parseTags(input.tags) : undefined,
    })

    await logAudit(actor.id, 'teacher_update', 'Teacher', String(id), input)
    return mapTeacherResponse(updated)
  },

  async remove(actor: Actor, id: number, reason?: string) {
    assertAcademicAccess(actor)

    await teacherRepository.delete(id)
    await logAudit(actor.id, 'teacher_delete', 'Teacher', String(id), { reason })
    return { saved: true }
  },

  async updateByPermission(actor: Actor, id: number, input: Record<string, unknown>) {
    assertPermission(actor, 'users:manage')
    const updated = await teacherRepository.update(id, input as any)
    await auditLogRepository.create({
      actorId: parseInt(actor.id),
      action: 'teacher_update',
      entity: 'Teacher',
      entityId: id.toString(),
      detail: JSON.stringify(input),
    })
    return mapTeacherResponse(updated)
  },

  async removeByPermission(actor: Actor, id: number) {
    assertPermission(actor, 'users:manage')
    const teacher = await prisma.teacher.findUnique({
      where: { id },
      include: { courses: true },
    })
    if ((teacher?.courses?.length || 0) > 0) {
      throw ServiceError.validation('Cannot delete teacher with assigned courses', 400)
    }
    await teacherRepository.delete(id)
    await auditLogRepository.create({
      actorId: parseInt(actor.id),
      action: 'teacher_delete',
      entity: 'Teacher',
      entityId: id.toString(),
      detail: JSON.stringify({ name: teacher?.name, teacherId: teacher?.teacherId }),
    })
    return { saved: true }
  },

  async getBulkImportOptions(actor: Actor) {
    assertAcademicAccess(actor)
    const roles = await roleRepository.findAllWithPermissions()
    const courses = await prisma.course.findMany({
      select: {
        id: true,
        name: true,
        category: true,
        subcategory: true,
        level: true,
        teacherId: true,
      },
    })
    return {
      roles: roles.map((role) => ({
        ...role,
        permissions: role.permissions.map((p) => p.permission),
      })),
      courses: courses.map((course) => ({
        ...course,
        available: !course.teacherId,
      })),
    }
  },
}
