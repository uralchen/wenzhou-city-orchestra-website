import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { importService } from '@/lib/services/import.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { importBodySchema } from '@/lib/validators/admin'

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const body = await parseJsonBody(request, importBodySchema)
    return importService.importData(auth.user!, body)
  })
}
