import { handleService } from "@/lib/api/handle-service"
import { requireSession } from "@/lib/auth/require"
import { studentAffairsService } from "@/lib/services/student-affairs.service"

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => studentAffairsService.getDashboard(auth.user!))
}
