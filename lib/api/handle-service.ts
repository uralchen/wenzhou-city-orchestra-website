import { NextResponse } from 'next/server'
import { ServiceError } from '@/lib/services/errors'
import { authFailure, jsonSuccess } from '@/lib/api/route-helpers'
import { created, internalError } from '@/lib/api/response'

export async function handleService<T>(
  fn: () => Promise<T>,
  options?: { status?: number }
): Promise<NextResponse> {
  try {
    const data = await fn()
    if (options?.status === 201) {
      return created(data)
    }
    return jsonSuccess(data)
  } catch (error) {
    if (error instanceof ServiceError) {
      return authFailure(error.message, error.httpStatus)
    }
    console.error(error)
    return internalError('Internal Server Error')
  }
}
