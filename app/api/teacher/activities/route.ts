import { handleService } from "@/lib/api/handle-service"
import { requireSession } from "@/lib/auth/require"
import { teacherPortalService } from "@/lib/services/teacher-portal.service"

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => teacherPortalService.getActivities(auth.user!))
}
