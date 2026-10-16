import { unstable_noStore as noStore } from 'next/cache'
import { contentMapRepository } from '@/lib/repositories/content-map.repository'

export async function getContentMap(): Promise<Record<string, unknown>> {
  // 内容管理中心会运行时改写 content-map.json，禁止静态缓存旧数据
  noStore()
  return contentMapRepository.read()
}

export function unwrapContentSection<T>(contentMap: Record<string, unknown>, key: string): T | undefined {
  return contentMap[key] as T | undefined
}
