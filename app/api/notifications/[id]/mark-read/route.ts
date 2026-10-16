import { handleService } from '@/lib/api/handle-service'
import { notificationService } from '@/lib/services/notification.service'

export async function PATCH(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const notificationId = parseInt(params.id)
  return handleService(() => notificationService.markRead(notificationId))
}
