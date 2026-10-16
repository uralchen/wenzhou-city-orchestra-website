import { handleService } from "@/lib/api/handle-service"
import { requireSession } from "@/lib/auth/require"
import { scheduleUploadService } from "@/lib/services/schedule-upload.service"

export async function POST(request: Request) {
  const auth = await requireSession()
  if (auth.error) return auth.error
  const formData = await request.formData()
  const file = formData.get("file") as File
  const semester = (formData.get("semester") as string) || "2025-spring"
  return handleService(() => scheduleUploadService.uploadFile(auth.user!, file, semester))
}
