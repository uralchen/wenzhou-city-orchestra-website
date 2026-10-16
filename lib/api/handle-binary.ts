import { NextResponse } from 'next/server'
import { ServiceError } from '@/lib/services/errors'
import { authFailure } from '@/lib/api/route-helpers'
import { internalError } from '@/lib/api/response'

export async function handleBinaryService(
  fn: () => Promise<{ buffer: Buffer | Uint8Array; contentType: string; filename: string }>
): Promise<NextResponse> {
  try {
    const { buffer, contentType, filename } = await fn()
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    if (error instanceof ServiceError) {
      return authFailure(error.message, error.httpStatus)
    }
    console.error(error)
    return internalError('Internal Server Error')
  }
}
