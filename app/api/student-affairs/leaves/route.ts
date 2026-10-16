import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { leaveRequestService } from '@/lib/services/leave-request.service'
import { parseJsonBody, parseSearchParams } from '@/lib/validators/parse'
import { leaveCreateBodySchema } from '@/lib/validators/student-affairs'
import { leaveListQuerySchema } from '@/lib/validators/common'

export async function GET(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  const query = parseSearchParams(new URL(request.url).searchParams, leaveListQuerySchema)

  return handleService(
    () =>
      leaveRequestService.list(auth.user!, {
        page: query.page,
        pageSize: query.pageSize,
        status: query.status,
        studentId: query.studentId,
      }),
    { status: 201 }
  )
}

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const data = await parseJsonBody(request, leaveCreateBodySchema)
    return leaveRequestService.create(auth.user!, data)
  })
}
