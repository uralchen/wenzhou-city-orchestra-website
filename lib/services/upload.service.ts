import { savePublicFile } from '@/lib/storage'

export const uploadService = {
  async saveFile(file: File) {
    const buffer = Buffer.from(await file.arrayBuffer())
    return savePublicFile({
      buffer,
      filename: file.name,
      contentType: file.type || undefined,
    })
  },
}
