import { NextRequest } from "next/server"
import { handleService } from "@/lib/api/handle-service"
import { requireSession } from "@/lib/auth/require"
import { studentPortalService } from "@/lib/services/student-portal.service"
import { ServiceError } from "@/lib/services/errors"

export async function GET(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error
  const requestedStudentId = new URL(request.url).searchParams.get("studentId")
  if (requestedStudentId && requestedStudentId !== auth.user!.studentId) {
    return handleService(() => { throw ServiceError.forbidden("Forbidden") })
  }
  return handleService(() => studentPortalService.getProfile(auth.user!))
}
