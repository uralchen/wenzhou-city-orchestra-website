import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { subscriptionService } from '@/lib/services/subscription.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { subscribeBodySchema } from '@/lib/validators/public'
import { verifyTurnstile } from '@/lib/turnstile'
import { clientKey, rateLimit } from '@/lib/rate-limit'
import { ServiceError } from '@/lib/services/errors'

export async function POST(request: NextRequest) {
  return handleService(async () => {
    if (!rateLimit(clientKey(request, 'subscribe'), 8, 10 * 60 * 1000).ok) {
      throw ServiceError.tooMany()
    }
    const body = await parseJsonBody(request, subscribeBodySchema)
    await verifyTurnstile(
      body.turnstileToken,
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    )
    return subscriptionService.subscribe(body.email)
  })
}
