import { handleService } from '@/lib/api/handle-service'
import { notificationService } from '@/lib/services/notification.service'
import { parseJsonBody, parseSearchParams } from '@/lib/validators/parse'
import {
  notificationCreateBodySchema,
  notificationListQuerySchema,
} from '@/lib/validators/content-map'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = parseSearchParams(searchParams, notificationListQuerySchema)

  return handleService(() =>
    notificationService.list({
      category: query.category ?? null,
      limit: query.limit,
    })
  )
}

export async function POST(req: Request) {
  return handleService(async () => {
    const body = await parseJsonBody(req, notificationCreateBodySchema)
    return notificationService.create(body)
  })
}
