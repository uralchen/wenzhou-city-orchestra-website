import { NextRequest } from 'next/server'
import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { adminCourseService } from '@/lib/services/admin.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { z } from 'zod'

const courseBodySchema = z.object({
  name: z.string().min(1).max(200),
  category: z.string().min(1).max(50),
  subcategory: z.string().max(100).nullable().optional(),
  level: z.coerce.number().int().min(1).max(10).optional(),
  required: z.boolean().optional(),
  autoEnroll: z.boolean().optional(),
  maxStudents: z.coerce.number().int().positive().nullable().optional(),
  teacherId: z.coerce.number().int().positive().nullable().optional(),
  code: z.string().max(50).nullable().optional(),
  instrument: z.string().max(100).nullable().optional(),
  teachFormat: z.string().max(50).nullable().optional(),
  enrolMode: z.enum(['assigned', 'elective']).optional(),
  durationMinutes: z.coerce.number().int().positive().nullable().optional(),
  weeklyFrequency: z.coerce.number().int().positive().nullable().optional(),
  roomHint: z.string().max(200).nullable().optional(),
  status: z.enum(['draft', 'active', 'ended', 'disabled']).optional(),
})

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => adminCourseService.list(auth.user!))
}

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(async () => {
    const body = await parseJsonBody(request, courseBodySchema)
    return adminCourseService.create(auth.user!, body)
  })
}
