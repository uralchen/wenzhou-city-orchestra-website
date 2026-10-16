import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { teacherPortalService } from '@/lib/services/teacher-portal.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { updateCourseBodySchema } from '@/lib/validators/teacher'

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const body = await parseJsonBody(request, updateCourseBodySchema)
    return teacherPortalService.updateCourse(auth.user!, body)
  })
}
