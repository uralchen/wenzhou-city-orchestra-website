import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { scheduleRegenerateService } from '@/lib/services/schedule-regenerate.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { semesterBodySchema } from '@/lib/validators/common'

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const body = await parseJsonBody(request, semesterBodySchema)
    return scheduleRegenerateService.regeneratePersonal(auth.user!, body.semester)
  })
}
