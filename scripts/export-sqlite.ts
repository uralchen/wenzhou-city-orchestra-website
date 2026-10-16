import { promises as fs } from 'fs'
import path from 'path'
import { prisma } from '../lib/db/prisma'

const EXPORT_PATH = path.join(process.cwd(), 'data', 'sqlite-export.json')

const MODELS = [
  'role',
  'rolePermission',
  'user',
  'teacher',
  'student',
  'course',
  'enrollment',
  'notification',
  'inquiry',
  'courseAssignment',
  'enrolmentWindow',
  'gradeUpload',
  'auditLog',
  'pushAvailable',
  'gradeRatio',
  'timetable',
  'studentSchedule',
  'leaveRequest',
  'rewardRecord',
  'studentNotice',
  'scheduleSnapshot',
  'officialSchedule',
  'subscription',
] as const

export async function exportSqliteData() {
  const data: Record<string, unknown[]> = {}
  for (const model of MODELS) {
    const delegate = (prisma as Record<string, any>)[model]
    if (!delegate?.findMany) {
      console.warn(`跳过未知模型: ${model}`)
      continue
    }
    data[model] = await delegate.findMany()
  }
  await fs.mkdir(path.dirname(EXPORT_PATH), { recursive: true })
  await fs.writeFile(EXPORT_PATH, JSON.stringify(data, null, 2), 'utf-8')
  return { path: EXPORT_PATH, counts: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length])) }
}

async function main() {
  const result = await exportSqliteData()
  console.log('SQLite 数据已导出:', result.path)
  console.log(result.counts)
}

if (process.argv[1]?.includes('export-sqlite')) {
  main()
    .catch((error) => {
      console.error(error)
      process.exit(1)
    })
    .finally(async () => {
      await prisma.$disconnect()
    })
}
