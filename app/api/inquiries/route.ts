import { handleService } from '@/lib/api/handle-service'
import { inquiryService } from '@/lib/services/inquiry.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { inquirySubmitBodySchema } from '@/lib/validators/inquiry'
import { clientKey, rateLimit } from '@/lib/rate-limit'
import { ServiceError } from '@/lib/services/errors'

function getClientIp(request: Request) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    undefined
  )
}

export async function POST(request: Request) {
  return handleService(async () => {
    if (!rateLimit(clientKey(request, 'inquiry'), 8, 10 * 60 * 1000).ok) {
      throw ServiceError.tooMany()
    }
    const body = await parseJsonBody(request, inquirySubmitBodySchema)
    return inquiryService.submit(body, getClientIp(request))
  })
}
