import { handleService } from "@/lib/api/handle-service"
import { enrollmentService } from "@/lib/services/enrollment.service"

export async function GET() {
  return handleService(() => enrollmentService.listAllWithRelations())
}
