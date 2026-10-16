import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { gradeService } from '@/lib/services/grade.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { gradeApproveBodySchema } from '@/lib/validators/admin'

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const body = await parseJsonBody(request, gradeApproveBodySchema)
    return gradeService.batchApprove(auth.user!, body)
  })
}
