import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { parseJsonBody } from '@/lib/validators/parse'
import { enrollBodySchema } from '@/lib/validators/student'
import { studentPortalService } from '@/lib/services/student-portal.service'

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => studentPortalService.getEnrollPage(auth.user!))
}

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const { courseIds } = await parseJsonBody(request, enrollBodySchema)
    return studentPortalService.submitEnroll(auth.user!, courseIds)
  })
}
