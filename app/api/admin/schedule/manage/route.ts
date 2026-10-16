import { NextRequest } from "next/server"
import { handleService } from "@/lib/api/handle-service"
import { requireSession } from "@/lib/auth/require"
import { scheduleManageService } from "@/lib/services/schedule-manage.service"

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error
  const semester = new URL(request.url).searchParams.get("semester") || ""
  return handleService(() => scheduleManageService.getStatus(auth.user!, semester))
}
