import { handleService } from '@/lib/api/handle-service'
import { requireContentManager } from '@/lib/auth/require'
import { contentMapService } from '@/lib/services/content-map.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { contentMapBodySchema } from '@/lib/validators/content-map'

export async function GET() {
  return handleService(() => contentMapService.get())
}

async function handleWrite(req: Request) {
  const auth = await requireContentManager()
  if (auth.error) return auth.error

  return handleService(async () => {
    const body = await parseJsonBody(req, contentMapBodySchema)
    return contentMapService.save(auth.user!, body)
  })
}

export async function POST(req: Request) {
  return handleWrite(req)
}

export async function PUT(req: Request) {
  return handleWrite(req)
}
