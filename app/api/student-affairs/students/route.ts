import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { studentAffairsService } from '@/lib/services/student-affairs.service'
import { parseJsonBody, parseSearchParams } from '@/lib/validators/parse'
import { listSearchQuerySchema, studentCreateBodySchema } from '@/lib/validators'

export async function GET(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  const query = parseSearchParams(new URL(request.url).searchParams, listSearchQuerySchema)

  return handleService(() =>
    studentAffairsService.listStudents(auth.user!, {
      page: query.page,
      pageSize: query.pageSize,
      search: query.search,
      status: query.status,
    })
  )
}

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const data = await parseJsonBody(request, studentCreateBodySchema)
    return studentAffairsService.createStudent(auth.user!, data)
  })
}
