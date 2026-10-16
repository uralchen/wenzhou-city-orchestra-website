import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { studentNoticeService } from '@/lib/services/student-affairs.service'
import { parseJsonBody, parseRouteId } from '@/lib/validators/parse'
import { studentNoticeUpdateBodySchema } from '@/lib/validators/student-affairs'

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const data = await parseJsonBody(request, studentNoticeUpdateBodySchema)
    return studentNoticeService.update(auth.user!, parseRouteId(params.id), data)
  })
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => studentNoticeService.remove(auth.user!, parseRouteId(params.id)))
}
