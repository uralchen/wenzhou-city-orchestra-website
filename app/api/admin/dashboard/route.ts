import { handleService } from "@/lib/api/handle-service"
import { requireSession } from "@/lib/auth/require"
import { adminDashboardService } from "@/lib/services/admin.service"

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => adminDashboardService.getSummary(auth.user!))
}
