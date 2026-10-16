import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { studentNoticeService } from '@/lib/services/student-affairs.service'
import { parseJsonBody, parseSearchParams } from '@/lib/validators/parse'
import {
  noticeListQuerySchema,
  studentNoticeCreateBodySchema,
} from '@/lib/validators'

export async function GET(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  const query = parseSearchParams(new URL(request.url).searchParams, noticeListQuerySchema)

  return handleService(() =>
    studentNoticeService.list(auth.user!, {
      page: query.page,
      pageSize: query.pageSize,
      isPinned: query.isPinned ?? null,
    })
  )
}

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const data = await parseJsonBody(request, studentNoticeCreateBodySchema)
    return studentNoticeService.create(auth.user!, data)
  })
}
