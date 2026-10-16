import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { forbidden, unauthorized } from '@/lib/api/response'
import { canManageContent, hasPermission } from '@/lib/permissions'

type AuthUser = {
  id: string
  role: string
  permissions: string[]
  studentId?: string
  name?: string | null
}

export async function requireSession() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return { session: null, user: null, error: unauthorized() }
  }
  const user: AuthUser = {
    id: session.user.id,
    role: session.user.role,
    permissions: session.user.permissions || [],
    studentId: session.user.studentId,
    name: session.user.name,
  }
  return { session, user, error: null }
}

export async function requirePermission(permission: string | string[]) {
  const result = await requireSession()
  if (result.error) return result
  if (!hasPermission(result.user!.permissions, permission)) {
    return { session: null, user: null, error: forbidden() }
  }
  return result
}

export async function requireContentManager() {
  const result = await requireSession()
  if (result.error) return result
  if (!canManageContent(result.user!.role, result.user!.permissions)) {
    return { session: null, user: null, error: forbidden('需要内容管理权限') }
  }
  return result
}
