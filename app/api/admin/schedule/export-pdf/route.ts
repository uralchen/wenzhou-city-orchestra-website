import { NextRequest } from 'next/server'
import { handleBinaryService } from '@/lib/api/handle-binary'
import { requireSession } from '@/lib/auth/require'
import { scheduleExportPdfService } from '@/lib/services/schedule-export-pdf.service'
import { parseJsonBody } from '@/lib/validators/parse'
import { z } from 'zod'

const exportPdfBodySchema = z.object({
  semester: z.string().min(1).max(50),
})

export async function POST(request: NextRequest) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  return handleBinaryService(async () => {
    const { semester } = await parseJsonBody(request, exportPdfBodySchema)
    return scheduleExportPdfService.exportPdf(auth.user!, semester)
  })
}
