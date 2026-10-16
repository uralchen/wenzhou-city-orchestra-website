import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import type { Actor } from '@/lib/services/types'

export async function getActorFromSession(): Promise<Actor | null> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null

  return {
    id: session.user.id,
    role: session.user.role,
    permissions: session.user.permissions || [],
    studentId: session.user.studentId,
    name: session.user.name,
  }
}
