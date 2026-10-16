import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { teacherService } from '@/lib/services/teacher.service'
import { parseJsonBody, parseRouteId } from '@/lib/validators/parse'
import { adminTeacherUpdateBodySchema, teacherDeleteBodySchema } from '@/lib/validators'

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleService(async () => {
    const data = await parseJsonBody(request, adminTeacherUpdateBodySchema)
    return teacherService.updateByPermission(auth.user!, parseRouteId(params.id), data)
  })
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => teacherService.removeByPermission(auth.user!, parseRouteId(params.id)))
}
