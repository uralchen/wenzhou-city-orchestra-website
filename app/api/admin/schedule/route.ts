import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { adminScheduleService } from '@/lib/services/admin-schedule.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { scheduleCreateBodySchema } from '@/lib/validators/admin'

export async function GET(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error
  const { searchParams } = new URL(request.url)
  return handleService(() =>
    adminScheduleService.list(auth.user!, {
      semester: searchParams.get('semester') || undefined,
      weekDay: searchParams.get('weekDay'),
      period: searchParams.get('period'),
    })
  )
}

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const body = await parseJsonBody(request, scheduleCreateBodySchema)
    return adminScheduleService.create(auth.user!, body)
  })
}
