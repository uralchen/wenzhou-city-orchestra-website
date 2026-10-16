import { NextResponse } from 'next/server'
import {
  apiSuccess,
  unauthorized,
  forbidden,
  notFound,
  validationError,
  badRequest,
  conflict,
  internalError,
} from '@/lib/api/response'

export function authFailure(error: string, status: number) {
  if (status === 401) return unauthorized(error)
  if (status === 403) return forbidden(error)
  if (status === 404) return notFound(error)
  if (status === 400) return badRequest(error)
  if (status === 409) return conflict(error)
  if (status === 422) return validationError(error)
  return internalError(error)
}

export function jsonSuccess<T>(data: T, status = 200) {
  return apiSuccess(data, status)
}

export function jsonError(message: string, status = 500) {
  return authFailure(message, status)
}

/** @deprecated Prefer apiSuccess / authFailure helpers */
export { NextResponse }
