import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { teacherService } from '@/lib/services/teacher.service'
import { parseTeacherRequest } from '@/lib/utils/parse-teacher-request'
import { parseSearchParams } from '@/lib/validators/parse'
import { teacherListQuerySchema } from '@/lib/validators/common'

export async function GET(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  const query = parseSearchParams(new URL(request.url).searchParams, teacherListQuerySchema)

  return handleService(() =>
    teacherService.list(auth.user!, {
      q: query.q,
      page: query.page,
      pageSize: query.pageSize,
    })
  )
}

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const { data, photoPath } = await parseTeacherRequest(request)
    return teacherService.create(auth.user!, {
      ...data,
      photo: photoPath || data.photo || null,
    })
  })
}
