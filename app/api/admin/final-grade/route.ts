import { handleService } from '@/lib/api/handle-service'
import { enrollmentService } from '@/lib/services/enrollment.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { finalGradeBodySchema } from '@/lib/validators/admin'

export async function POST(req: Request) {
  return handleService(async () => {
    const body = await parseJsonBody(req, finalGradeBodySchema)
    return enrollmentService.approveFinalGrade(body)
  })
}
