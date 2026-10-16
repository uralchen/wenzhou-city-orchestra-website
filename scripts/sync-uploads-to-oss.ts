import { promises as fs } from 'fs'
import path from 'path'
import { isOssConfigured, savePublicFile } from '../lib/storage'

async function walk(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await walk(full)))
    } else {
      files.push(full)
    }
  }
  return files
}

function rewriteUrls(value: unknown, mapping: Record<string, string>): unknown {
  if (typeof value === 'string') {
    return mapping[value] || value
  }
  if (Array.isArray(value)) {
    return value.map((item) => rewriteUrls(item, mapping))
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [key, rewriteUrls(item, mapping)])
    )
  }
  return value
}

async function main() {
  if (!isOssConfigured()) {
    throw new Error('未配置 OSS，请先填写 OSS_REGION / OSS_ACCESS_KEY_ID / OSS_ACCESS_KEY_SECRET / OSS_BUCKET')
  }

  const uploadsRoot = path.join(process.cwd(), 'public', 'uploads')
  const files = await walk(uploadsRoot)
  const mapping: Record<string, string> = {}

  for (const file of files) {
    const relative = path.relative(path.join(process.cwd(), 'public'), file).split('\\').join('/')
    const buffer = await fs.readFile(file)
    const stored = await savePublicFile({
      buffer,
      filename: path.basename(file),
      key: relative,
    })
    mapping[`/${relative}`] = stored.url
    console.log(`${relative} -> ${stored.url}`)
  }

  const contentMapPath = path.join(process.cwd(), 'data', 'content-map.json')
  const contentMap = JSON.parse(await fs.readFile(contentMapPath, 'utf-8'))
  const updated = rewriteUrls(contentMap, mapping)
  await fs.writeFile(contentMapPath, JSON.stringify(updated, null, 2), 'utf-8')
  console.log(`已更新 content-map.json，共迁移 ${files.length} 个文件`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
