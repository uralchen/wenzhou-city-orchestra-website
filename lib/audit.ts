import { prisma } from '@/lib/db/prisma'

export async function logAudit(
  actorId: number | string,
  action: string,
  entity: string,
  entityId?: string,
  detail?: any,
  ip?: string
) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: typeof actorId === "string" ? parseInt(actorId) : actorId,
        action,
        entity,
        entityId,
        detail: detail ? JSON.stringify(detail) : undefined,
        ip
      }
    })
  } catch (e) {
    console.error("Failed to write audit log", e)
  }
}




