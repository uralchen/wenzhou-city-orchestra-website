/**
 * 从 data/seeds/timetable-2025-2026.json 导入可编辑周课表。
 * 用法: npx tsx scripts/import-timetable-from-seed.ts
 */
import fs from 'fs'
import path from 'path'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const seedPath = path.join(process.cwd(), 'data/seeds/timetable-2025-2026.json')

type Entry = {
  weekDay: number
  period: number
  courseName: string
  teacherName?: string | null
  room?: string | null
}

type Seed = {
  semester: string
  sourceLabel: string
  periods: { period: number; startTime: string; endTime: string }[]
  entries: Entry[]
}

async function main() {
  const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8')) as Seed
  const periodMap = new Map(seed.periods.map((p) => [p.period, p]))

  await prisma.timetable.deleteMany({ where: { semester: seed.semester } })

  let created = 0
  for (const entry of seed.entries) {
    const slot = periodMap.get(entry.period)
    await prisma.timetable.create({
      data: {
        semester: seed.semester,
        weekDay: entry.weekDay,
        period: entry.period,
        startTime: slot?.startTime || null,
        endTime: slot?.endTime || null,
        courseName: entry.courseName,
        teacherName: entry.teacherName || null,
        room: entry.room || null,
        tags: JSON.stringify({ source: seed.sourceLabel }),
      },
    })
    created++
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        semester: seed.semester,
        sourceLabel: seed.sourceLabel,
        created,
      },
      null,
      2
    )
  )
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
