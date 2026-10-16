import type { ApiErrorCode } from '@/lib/api/response'

export class ServiceError extends Error {
  code: ApiErrorCode
  httpStatus: number

  constructor(code: ApiErrorCode, message: string, httpStatus?: number) {
    super(message)
    this.name = 'ServiceError'
    this.code = code
    this.httpStatus = httpStatus ?? defaultHttpStatus(code)
  }

  static unauthorized(message = '未登录或会话已过期') {
    return new ServiceError('UNAUTHORIZED', message)
  }

  static forbidden(message = '权限不足') {
    return new ServiceError('FORBIDDEN', message)
  }

  static notFound(message = '资源不存在') {
    return new ServiceError('NOT_FOUND', message)
  }

  static validation(message = '请求参数无效', httpStatus = 422) {
    return new ServiceError('VALIDATION_ERROR', message, httpStatus)
  }

  static conflict(message = '资源冲突') {
    return new ServiceError('CONFLICT', message)
  }

  static tooMany(message = '请求过于频繁，请稍后再试') {
    return new ServiceError('RATE_LIMITED', message)
  }

  static internal(message = '服务器内部错误') {
    return new ServiceError('INTERNAL_ERROR', message)
  }
}

function defaultHttpStatus(code: ApiErrorCode): number {
  switch (code) {
    case 'UNAUTHORIZED':
      return 401
    case 'FORBIDDEN':
      return 403
    case 'NOT_FOUND':
      return 404
    case 'VALIDATION_ERROR':
      return 422
    case 'CONFLICT':
      return 409
    case 'RATE_LIMITED':
      return 429
    default:
      return 500
  }
}
