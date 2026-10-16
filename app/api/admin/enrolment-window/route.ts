import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requirePermission } from '@/lib/auth/require'
import { PERMISSIONS } from '@/lib/permissions'
import { adminMockService } from '@/lib/services/admin.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { z } from 'zod'

const enrolmentWindowBodySchema = z.object({
  scope: z.string().min(1).default('global'),
  open: z.boolean(),
  startAt: z.string().nullable().optional(),
  endAt: z.string().nullable().optional(),
})

export async function GET() {
  const auth = await requirePermission(PERMISSIONS.ENROLMENT_TOGGLE)
  if (auth.error) return auth.error
  return handleService(() => adminMockService.getEnrolmentWindow())
}

export async function POST(request: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.ENROLMENT_TOGGLE)
  if (auth.error) return auth.error
  return handleService(async () => {
    const body = await parseJsonBody(request, enrolmentWindowBodySchema)
    return adminMockService.setEnrolmentWindow(auth.user!, body)
  })
}
