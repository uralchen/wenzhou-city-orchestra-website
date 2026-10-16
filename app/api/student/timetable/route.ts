import { handleService } from "@/lib/api/handle-service"
import { requireSession } from "@/lib/auth/require"
import { studentPortalService } from "@/lib/services/student-portal.service"

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => studentPortalService.getTimetable(auth.user!))
}
