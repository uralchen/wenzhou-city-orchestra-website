import { NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth/require'
import { teacherPortalService } from '@/lib/services/teacher-portal.service'
import { ServiceError } from '@/lib/services/errors'
import { authFailure } from '@/lib/api/route-helpers'
import { internalError } from '@/lib/api/response'

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error
  try {
    const { content, filename } = await teacherPortalService.exportSchedulePdf(auth.user!)
    return new NextResponse(content, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    if (error instanceof ServiceError) return authFailure(error.message, error.httpStatus)
    return internalError('Internal Server Error')
  }
}
