import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { leaveRequestService } from '@/lib/services/leave-request.service'
import { parseJsonBody, parseRouteId } from '@/lib/validators/parse'
import { leaveReviewBodySchema } from '@/lib/validators/student-affairs'

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const data = await parseJsonBody(request, leaveReviewBodySchema)
    return leaveRequestService.review(auth.user!, parseRouteId(params.id), data)
  })
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => leaveRequestService.remove(auth.user!, parseRouteId(params.id)))
}
