import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { adminNoticeService } from '@/lib/services/admin-notice.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { noticeCreateBodySchema } from '@/lib/validators/admin'

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => adminNoticeService.list(auth.user!))
}

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const body = await parseJsonBody(request, noticeCreateBodySchema)
    return adminNoticeService.create(auth.user!, body)
  })
}
