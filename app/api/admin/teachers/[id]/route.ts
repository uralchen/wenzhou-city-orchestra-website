import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { teacherService } from '@/lib/services/teacher.service'
import { parseTeacherRequest, teacherUpdateBodySchema } from '@/lib/utils/parse-teacher-request'
import { parseJsonBody, parseRouteId } from '@/lib/validators/parse'
import { teacherDeleteBodySchema } from '@/lib/validators/teacher'

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const { data, photoPath } = await parseTeacherRequest(request, teacherUpdateBodySchema)
    return teacherService.update(auth.user!, parseRouteId(params.id), {
      ...data,
      photo: photoPath || data.photo || undefined,
    })
  })
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const { reason } = await parseJsonBody(request, teacherDeleteBodySchema)
    return teacherService.remove(auth.user!, parseRouteId(params.id), reason)
  })
}
