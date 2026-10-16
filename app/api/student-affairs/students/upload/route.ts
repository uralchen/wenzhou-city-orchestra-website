import { handleService } from '@/lib/api/handle-service'
import { requireSession } from '@/lib/auth/require'
import { studentUploadService } from '@/lib/services/student-upload.service'

export async function POST(request: Request) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  const contentType = request.headers.get('content-type') || ''

  // JSON 确认导入
  if (contentType.includes('application/json')) {
    return handleService(async () => {
      const body = await request.json()
      if (body?.mode === 'confirm' && Array.isArray(body.students)) {
        return studentUploadService.confirm(auth.user!, body.students)
      }
      throw new Error('无效的确认请求')
    })
  }

  // multipart：默认仅预览，不写库
  const formData = await request.formData()
  const file = formData.get('file') as File
  const mode = String(formData.get('mode') || 'preview')
  return handleService(async () => {
    if (mode === 'import') {
      // 兼容旧客户端：上传即导入
      return studentUploadService.uploadFile(auth.user!, file)
    }
    return studentUploadService.preview(auth.user!, file)
  })
}
