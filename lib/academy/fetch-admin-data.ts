import { getActorFromSession } from '@/lib/services/session'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

export type AdminFetchError = {
  code: 'network' | 'http' | 'parse'
  message: string
  status?: number
}

export type AdminFetchResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: AdminFetchError }

function serialize<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export async function loadAdminData<T>(
  loader: (actor: Actor) => Promise<T>
): Promise<AdminFetchResult<T>> {
  try {
    const actor = await getActorFromSession()
    if (!actor) {
      return {
        ok: false,
        error: {
          code: 'http',
          message: '未登录或会话已过期',
          status: 401,
        },
      }
    }

    const data = serialize(await loader(actor))
    return { ok: true, data }
  } catch (error) {
    if (error instanceof ServiceError) {
      const forbidden = error.httpStatus === 403 || error.code === 'FORBIDDEN'
      return {
        ok: false,
        error: {
          code: 'http',
          message: forbidden ? '权限不足，无法访问此数据' : error.message,
          status: error.httpStatus,
        },
      }
    }

    console.error(error)
    return {
      ok: false,
      error: {
        code: 'http',
        message: '数据加载失败',
      },
    }
  }
}

/** @deprecated 后台页面请改用 loadAdminData，避免服务端自调 API 丢失登录态 */
export const fetchAdminData = loadAdminData

export function getErrorVariant(error: AdminFetchError): 'network' | 'permission' | 'generic' {
  if (error.code === 'network') return 'network'
  if (error.status === 403) return 'permission'
  return 'generic'
}
