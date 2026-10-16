import type { NextRequest } from 'next/server'
import type { ZodType } from 'zod'
import type { TeacherUpsertInput } from '@/lib/services/teacher.service'
import { parseData } from '@/lib/validators/parse'
import { teacherCreateBodySchema, teacherUpdateBodySchema } from '@/lib/validators/teacher'
import { savePublicFile } from '@/lib/storage'

export async function parseTeacherRequest(
  request: NextRequest,
  schema: ZodType<TeacherUpsertInput> = teacherCreateBodySchema
): Promise<{ data: TeacherUpsertInput; photoPath?: string }> {
  const contentType = request.headers.get('content-type') || ''
  let raw: Record<string, unknown> = {}
  let photoPath: string | undefined

  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData()
    raw = Object.fromEntries(formData.entries())

    const file = formData.get('photo') as File | null
    if (file && typeof file !== 'string') {
      const buffer = Buffer.from(await file.arrayBuffer())
      const stored = await savePublicFile({
        buffer,
        filename: file.name,
        folder: 'teachers',
        contentType: file.type || undefined,
      })
      photoPath = stored.url
    }
  } else {
    try {
      raw = await request.json()
    } catch {
      const { ServiceError } = await import('@/lib/services/errors')
      throw ServiceError.validation('请求体不是有效的 JSON', 400)
    }
  }

  const data = parseData(schema, raw)

  return {
    data,
    photoPath,
  }
}

export { teacherUpdateBodySchema }
