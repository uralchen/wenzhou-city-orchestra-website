import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { adminNoticeService } from '@/lib/services/admin-notice.service'
import { parseJsonBody, parseRouteId } from '@/lib/validators/parse'
import { noticeUpdateBodySchema } from '@/lib/validators/admin'

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const data = await parseJsonBody(request, noticeUpdateBodySchema)
    return adminNoticeService.update(auth.user!, parseRouteId(params.id), data)
  })
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => adminNoticeService.remove(auth.user!, parseRouteId(params.id)))
}
