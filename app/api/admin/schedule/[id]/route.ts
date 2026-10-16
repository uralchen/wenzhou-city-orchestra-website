import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { adminScheduleService } from '@/lib/services/admin-schedule.service'
import { parseJsonBody, parseRouteId } from '@/lib/validators/parse'
import { scheduleUpdateBodySchema } from '@/lib/validators/admin'

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const body = await parseJsonBody(request, scheduleUpdateBodySchema)
    const updated = await adminScheduleService.update(auth.user!, parseRouteId(params.id), body)
    return { schedule: updated }
  })
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => adminScheduleService.remove(auth.user!, parseRouteId(params.id)))
}
