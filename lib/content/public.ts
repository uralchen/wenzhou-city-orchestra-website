import { unstable_noStore as noStore } from 'next/cache'
import { contentMapRepository } from '@/lib/repositories/content-map.repository'

const PLACEHOLDER_LABELS = new Set([
  '新团员',
  '新音乐会',
  '新公告',
  '职位',
  '李明',
  '王瑶',
  '张伟',
])

export type PublicMusician = {
  id: string
  name: string
  role: string
  photo?: string
  bio?: string
  photoPosition?: string
}

export type PublicConcert = {
  id: string
  title: string
  date: string
  venue: string
  cover?: string
  description?: string
  program?: string[]
  isPast?: boolean
}

export async function getContentMap(): Promise<any> {
  // 内容管理中心会运行时改写 content-map.json，禁止静态缓存旧数据
  noStore()
  try {
    return await contentMapRepository.read()
  } catch {
    return {}
  }
}

export function flattenActiveRecords(value: unknown): Record<string, any>[] {
  if (!value) return []
  if (Array.isArray(value)) {
    return value.filter((item) => isActiveRecord(item))
  }
  if (typeof value === 'object') {
    return Object.values(value as Record<string, unknown>)
      .flatMap((item) => (Array.isArray(item) ? item : [item]))
      .filter((item) => isActiveRecord(item))
  }
  return []
}

function isActiveRecord(item: unknown): item is Record<string, any> {
  if (!item || typeof item !== 'object') return false
  const record = item as Record<string, any>
  if (record.isActive === false) return false
  const label = String(record.title || record.name || '').trim()
  if (!label) return false
  if (PLACEHOLDER_LABELS.has(label)) return false
  return true
}

export function getPublicMusicians(contentMap: any): PublicMusician[] {
  const roles = contentMap?.about?.roles || {}
  const leadership = [
    ...(Array.isArray(roles.director) ? roles.director : []),
    ...(Array.isArray(roles.conductor) ? roles.conductor : []),
    ...(Array.isArray(roles.principals) ? roles.principals : []),
  ]
  const listedMembers = flattenActiveRecords(contentMap?.members?.members || contentMap?.members)

  const seen = new Set<string>()
  const people: PublicMusician[] = []

  for (const person of [...leadership, ...listedMembers]) {
    if (!isActiveRecord(person)) continue
    const name = String(person.name || '').trim()
    if (!name || PLACEHOLDER_LABELS.has(name)) continue
    const id = String(person.id || name)
    if (seen.has(id) || seen.has(name)) continue
    seen.add(id)
    seen.add(name)
    people.push({
      id,
      name,
      role: person.title || person.role || person.section || person.instrument || '乐团成员',
      photo: person.photo || undefined,
      bio: person.bio || undefined,
      photoPosition: person.photoPosition,
    })
  }

  return people
}

export function getPublicConcerts(contentMap: any): PublicConcert[] {
  const current = flattenActiveRecords(contentMap?.concerts?.currentSeason).map((item) =>
    toConcert(item, false)
  )
  const past = flattenActiveRecords(contentMap?.concerts?.past).map((item) =>
    toConcert(item, true)
  )
  return [...current, ...past]
}

export function findPublicMusician(contentMap: any, id: string): PublicMusician | undefined {
  return getPublicMusicians(contentMap).find((item) => item.id === id)
}

export function findPublicConcert(contentMap: any, id: string): PublicConcert | undefined {
  return getPublicConcerts(contentMap).find((item) => item.id === id)
}

export function formatDisplayDate(date: string | undefined): string {
  if (!date) return '日期待定'
  const parsed = Date.parse(date)
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toLocaleDateString('zh-CN')
  }
  return date
}

function toConcert(item: Record<string, any>, isPast: boolean): PublicConcert {
  return {
    id: String(item.id || item.title),
    title: String(item.title || '音乐会'),
    date: String(item.date || ''),
    venue: String(item.location || item.venue || '场地待定'),
    cover: item.cover || undefined,
    description: item.description || undefined,
    program: Array.isArray(item.program) ? item.program : undefined,
    isPast,
  }
}
