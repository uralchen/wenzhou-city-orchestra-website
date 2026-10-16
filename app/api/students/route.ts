import { handleService } from "@/lib/api/handle-service"
import { requireSession } from "@/lib/auth/require"
import { studentsApiService } from "@/lib/services/students-api.service"

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => studentsApiService.listAuthenticated(auth.user!))
}
