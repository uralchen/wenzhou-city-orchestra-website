import { handleService } from "@/lib/api/handle-service"
import { requireSession } from "@/lib/auth/require"
import { teacherService } from "@/lib/services/teacher.service"

export async function POST() {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => teacherService.getBulkImportOptions(auth.user!))
}
