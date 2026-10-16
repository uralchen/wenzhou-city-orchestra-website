import { handleService } from '@/lib/api/handle-service'
import { courseService } from '@/lib/services/course.service'

export async function GET() {
  return handleService(() => courseService.listAll())
}
