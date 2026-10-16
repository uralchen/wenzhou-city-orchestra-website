import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requirePermission } from '@/lib/auth/require'
import { PERMISSIONS } from '@/lib/permissions'
import { adminMockService } from '@/lib/services/admin.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { z } from 'zod'

const pushBodySchema = z.object({
  studentIds: z.array(z.coerce.number().int().positive()).min(1),
  courseIds: z.array(z.coerce.number().int().positive()).min(1),
  validUntil: z.string().nullable().optional(),
})

export async function GET() {
  const auth = await requirePermission(PERMISSIONS.ENROLMENT_PUSH)
  if (auth.error) return auth.error
  return handleService(() => adminMockService.getPushAvailable())
}

export async function POST(request: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.ENROLMENT_PUSH)
  if (auth.error) return auth.error
  return handleService(async () => {
    const body = await parseJsonBody(request, pushBodySchema)
    return adminMockService.pushAvailable(auth.user!, body)
  })
}
