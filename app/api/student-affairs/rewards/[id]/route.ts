import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { rewardRecordService } from '@/lib/services/reward-record.service'
import { parseJsonBody, parseRouteId } from '@/lib/validators/parse'
import { rewardUpdateBodySchema } from '@/lib/validators/student-affairs'

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const data = await parseJsonBody(request, rewardUpdateBodySchema)
    return rewardRecordService.update(auth.user!, parseRouteId(params.id), data)
  })
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => rewardRecordService.remove(auth.user!, parseRouteId(params.id)))
}
