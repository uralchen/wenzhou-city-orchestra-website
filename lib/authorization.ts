import { getServerSession } from "next-auth"
import { NextRequest } from "next/server"
import { authOptions } from "../lib/auth"

export async function getSessionUser(req?: NextRequest) {
  // NextAuth App Router: getServerSession can be called without req/res when using route handlers
  const session: any = await getServerSession(authOptions as any)
  return (session && (session as any).user) ? (session as any).user : null
}

export async function requirePermission(roles: string[]) {
  const sessionUser = await getSessionUser()
  if (!sessionUser) {
    return { ok: false, status: 401 as const, error: "Unauthorized" }
  }
  // Accept role name in token; also allow permissions array if present
  const hasRole = roles.includes(sessionUser.role)
  if (!hasRole) {
    return { ok: false, status: 403 as const, error: "Forbidden" }
  }
  return { ok: true as const, user: sessionUser }
}


