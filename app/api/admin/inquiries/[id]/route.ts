import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { inquiryService } from '@/lib/services/inquiry.service'
import { parseData, parseJsonBody } from '@/lib/validators/parse'
import { inquiryRouteIdSchema, inquiryUpdateBodySchema } from '@/lib/validators/inquiry'

function getClientIp(request: Request) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    undefined
  )
}

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(() => {
    const id = parseData(inquiryRouteIdSchema, params.id)
    return inquiryService.get(auth.user!, id)
  })
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const id = parseData(inquiryRouteIdSchema, params.id)
    const body = await parseJsonBody(request, inquiryUpdateBodySchema)
    return inquiryService.update(auth.user!, id, body, getClientIp(request))
  })
}
