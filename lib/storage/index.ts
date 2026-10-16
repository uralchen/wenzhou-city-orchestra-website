import { promises as fs } from 'fs'
import path from 'path'
import { ServiceError } from '@/lib/services/errors'

const MAX_FILE_BYTES = 80 * 1024 * 1024

function ossConfigured() {
  return Boolean(
    process.env.OSS_REGION &&
      process.env.OSS_ACCESS_KEY_ID &&
      process.env.OSS_ACCESS_KEY_SECRET &&
      process.env.OSS_BUCKET
  )
}

const DENIED_EXTENSIONS = new Set([
  '.exe',
  '.bat',
  '.cmd',
  '.sh',
  '.php',
  '.phtml',
  '.asp',
  '.aspx',
  '.js',
  '.mjs',
  '.cjs',
  '.html',
  '.htm',
  '.svg',
])

function safeFilename(name: string) {
  return path.basename(name).replace(/[^\w.\u4e00-\u9fa5-]+/g, '_')
}

function assertSafeUploadFilename(filename: string) {
  const ext = path.extname(filename).toLowerCase()
  if (DENIED_EXTENSIONS.has(ext)) {
    throw ServiceError.validation(`不允许上传该文件类型: ${ext || '(无扩展名)'}`, 400)
  }
}

function publicOssUrl(key: string) {
  const base = process.env.OSS_PUBLIC_BASE_URL?.replace(/\/$/, '')
  if (base) return `${base}/${key}`
  const bucket = process.env.OSS_BUCKET
  const region = process.env.OSS_REGION
  return `https://${bucket}.${region}.aliyuncs.com/${key}`
}

export async function savePublicFile(options: {
  buffer: Buffer
  filename: string
  folder?: string
  contentType?: string
  key?: string
}) {
  if (!options.buffer.length) {
    throw ServiceError.validation('文件内容为空', 400)
  }
  if (options.buffer.length > MAX_FILE_BYTES) {
    throw ServiceError.validation('文件过大，最大 80MB', 400)
  }

  assertSafeUploadFilename(options.filename)
  const filename = `${Date.now()}-${safeFilename(options.filename)}`
  const folder = (options.folder || '').replace(/^\/+|\/+$/g, '')
  const key =
    options.key?.replace(/^\/+/, '') ||
    (folder ? `uploads/${folder}/${filename}` : `uploads/${filename}`)

  if (ossConfigured()) {
    const mod = await import('ali-oss')
    const OSS = (mod as any).default || mod
    const client = new OSS({
      region: process.env.OSS_REGION,
      accessKeyId: process.env.OSS_ACCESS_KEY_ID!,
      accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET!,
      bucket: process.env.OSS_BUCKET,
      secure: true,
    })
    await client.put(key, options.buffer, {
      headers: options.contentType ? { 'Content-Type': options.contentType } : undefined,
    })
    return { url: publicOssUrl(key), key }
  }

  const localPath = path.join(process.cwd(), 'public', key)
  await fs.mkdir(path.dirname(localPath), { recursive: true })
  await fs.writeFile(localPath, options.buffer)
  return { url: `/${key}`, key }
}

export function isOssConfigured() {
  return ossConfigured()
}

export function resolvePublicUrl(keyOrUrl: string) {
  if (keyOrUrl.startsWith('http://') || keyOrUrl.startsWith('https://')) {
    return keyOrUrl
  }
  const key = keyOrUrl.replace(/^\/+/, '')
  if (ossConfigured()) return publicOssUrl(key)
  return `/${key}`
}
