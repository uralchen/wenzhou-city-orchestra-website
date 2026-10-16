import { NextResponse } from 'next/server'

export type ApiErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'ALREADY_EXISTS'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR'

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status })
}

export function created<T>(data: T) {
  return apiSuccess(data, 201)
}

export function apiError(
  code: ApiErrorCode,
  message: string,
  status: number
) {
  return NextResponse.json(
    { success: false, error: { code, message } },
    { status }
  )
}

export function unauthorized(message = '未登录或会话已过期') {
  return apiError('UNAUTHORIZED', message, 401)
}

export function forbidden(message = '权限不足') {
  return apiError('FORBIDDEN', message, 403)
}

export function notFound(message = '资源不存在') {
  return apiError('NOT_FOUND', message, 404)
}

export function validationError(message = '请求参数无效') {
  return apiError('VALIDATION_ERROR', message, 422)
}

export function badRequest(message = '请求无效') {
  return apiError('VALIDATION_ERROR', message, 400)
}

export function conflict(message = '资源冲突') {
  return apiError('CONFLICT', message, 409)
}

export function internalError(message = '服务器内部错误') {
  return apiError('INTERNAL_ERROR', message, 500)
}

export function paginated<T>(
  data: T[],
  pagination: { page: number; pageSize: number; total: number }
) {
  return NextResponse.json({ success: true, data, pagination })
}

export type ApiResponse<T> =
  | { success: true; data: T; pagination?: { page: number; pageSize: number; total: number } }
  | { success: false; error: { code: ApiErrorCode; message: string } }

export function unwrapApiData<T>(json: unknown): T {
  if (json && typeof json === 'object' && 'success' in json) {
    const payload = json as ApiResponse<T>
    if (payload.success) return payload.data
    throw new Error(payload.error.message)
  }
  return json as T
}
