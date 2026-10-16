import { handleService } from '@/lib/api/handle-service'
import { requireContentManager } from '@/lib/auth/require'
import { uploadService } from '@/lib/services/upload.service'
import { ServiceError } from '@/lib/services/errors'

export async function POST(req: Request) {
  const auth = await requireContentManager()
  if (auth.error) return auth.error

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  return handleService(async () => {
    if (!file) throw ServiceError.validation('请选择要上传的文件', 400)
    return uploadService.saveFile(file)
  })
}
