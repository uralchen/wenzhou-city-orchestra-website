import { handleService } from "@/lib/api/handle-service"
import { requireSession } from "@/lib/auth/require"
import { enrollmentService } from "@/lib/services/enrollment.service"

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => enrollmentService.listForTeacher(auth.user!))
}
