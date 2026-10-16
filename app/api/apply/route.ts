import { handleService } from '@/lib/api/handle-service'
import { inquiryService } from '@/lib/services/inquiry.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { applyBodySchema } from '@/lib/validators/public'
import { clientKey, rateLimit } from '@/lib/rate-limit'
import { ServiceError } from '@/lib/services/errors'

function getClientIp(request: Request) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    undefined
  )
}

/** @deprecated 请使用 POST /api/inquiries */
export async function POST(req: Request) {
  return handleService(async () => {
    if (!rateLimit(clientKey(req, 'apply'), 8, 10 * 60 * 1000).ok) {
      throw ServiceError.tooMany()
    }
    const data = await parseJsonBody(req, applyBodySchema)
    return inquiryService.submitLegacyApply(data, getClientIp(req))
  })
}
