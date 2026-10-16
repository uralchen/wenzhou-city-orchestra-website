import { unwrapApiData, type ApiResponse } from './response'

export class ApiClientError extends Error {
  code: string
  status: number

  constructor(message: string, code = 'INTERNAL_ERROR', status = 500) {
    super(message)
    this.name = 'ApiClientError'
    this.code = code
    this.status = status
  }
}

export async function parseApiResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    if (!res.ok) {
      throw new ApiClientError(res.statusText || '请求失败', 'INTERNAL_ERROR', res.status)
    }
    return undefined as T
  }

  const json = (await res.json()) as ApiResponse<T> | T

  if (json && typeof json === 'object' && 'success' in json) {
    const payload = json as ApiResponse<T>
    if (!payload.success) {
      throw new ApiClientError(payload.error.message, payload.error.code, res.status)
    }
    return payload.data
  }

  if (!res.ok) {
    const legacy = json as { error?: string }
    throw new ApiClientError(legacy.error || '请求失败', 'INTERNAL_ERROR', res.status)
  }

  return json as T
}

export async function apiFetch<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init)
  return parseApiResponse<T>(res)
}

export { unwrapApiData }
