import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { inquiryService } from '@/lib/services/inquiry.service'
import { parseSearchParams } from '@/lib/validators/parse'
import { inquiryListQuerySchema } from '@/lib/validators/inquiry'

export async function GET(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(() => {
    const query = parseSearchParams(request.nextUrl.searchParams, inquiryListQuerySchema)
    return inquiryService.list(auth.user!, query)
  })
}
