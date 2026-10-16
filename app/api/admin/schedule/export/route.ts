import { NextRequest } from 'next/server'
import { handleBinaryService } from '@/lib/api/handle-binary'
import { requireSession } from '@/lib/auth/require'
import { scheduleExportService } from '@/lib/services/schedule-export.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { semesterBodySchema } from '@/lib/validators/common'

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleBinaryService(async () => {
    const body = await parseJsonBody(request, semesterBodySchema)
    return scheduleExportService.exportExcel(auth.user!, body.semester)
  })
}
