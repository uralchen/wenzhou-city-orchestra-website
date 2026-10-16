import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { adminCourseService } from '@/lib/services/admin.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { courseIdBodySchema } from '@/lib/validators/common'

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const { courseId } = await parseJsonBody(request, courseIdBodySchema)
    return adminCourseService.unassignTeacher(auth.user!, courseId)
  })
}
