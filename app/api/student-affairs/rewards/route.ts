import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { rewardRecordService } from '@/lib/services/reward-record.service'
import { parseJsonBody, parseSearchParams } from '@/lib/validators/parse'
import { rewardCreateBodySchema } from '@/lib/validators/student-affairs'
import { rewardListQuerySchema } from '@/lib/validators/common'

export async function GET(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  const query = parseSearchParams(new URL(request.url).searchParams, rewardListQuerySchema)

  return handleService(
    () =>
      rewardRecordService.list(auth.user!, {
        page: query.page,
        pageSize: query.pageSize,
        type: query.type,
        studentId: query.studentId,
      }),
    { status: 201 }
  )
}

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const data = await parseJsonBody(request, rewardCreateBodySchema)
    return rewardRecordService.create(auth.user!, data)
  })
}
