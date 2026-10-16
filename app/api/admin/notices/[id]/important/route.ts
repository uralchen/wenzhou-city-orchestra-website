import { handleService } from "@/lib/api/handle-service"
import { requireSession } from "@/lib/auth/require"
import { adminNoticeService } from "@/lib/services/admin-notice.service"

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const auth = await requireSession()
  if (auth.error) return auth.error
  return handleService(() => adminNoticeService.publishAction(auth.user!, parseInt(params.id), "important"))
}
