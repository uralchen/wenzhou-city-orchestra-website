import { handleService } from "@/lib/api/handle-service"
import { requireSession } from "@/lib/auth/require"
import { adminStudentService } from "@/lib/services/admin.service"

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => adminStudentService.list(auth.user!))
}
