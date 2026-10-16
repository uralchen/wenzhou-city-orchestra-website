/**
 * 从 data/seeds/course-fields.xlsx「课程字段总览」生成/更新课程目录。
 * 用法: npx tsx scripts/import-course-catalog.ts
 */
import * as XLSX from 'xlsx'
import path from 'path'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const xlsxPath = path.join(process.cwd(), 'data/seeds/course-fields.xlsx')

type CatalogItem = {
  name: string
  category: string
  subcategory?: string
  instrument?: string
  teachFormat: string
  enrolMode: 'assigned' | 'elective'
  level: number
  required: boolean
  autoEnroll?: boolean
  durationMinutes?: number
  weeklyFrequency?: number
  roomHint?: string
}

const MAJOR_INSTRUMENTS = [
  '小提琴', '中提琴', '大提琴', '低音提琴',
  '长笛', '双簧管', '单簧管', '大管', '萨克斯',
  '小号', '圆号', '长号', '上低音号',
  '钢琴', '打击乐', '声乐', '吉他', '键盘', '贝斯', '架子鼓',
]

const THEORY_COURSES = [
  { name: '国际交流技巧 I', level: 1 },
  { name: '国际交流技巧 II', level: 2 },
  { name: '文章赏析 I', level: 1 },
  { name: '文章赏析 II', level: 2 },
  { name: '脑力激荡', level: 1 },
  { name: '音乐基础训练 I', level: 1 },
  { name: '音乐基础训练 II', level: 2 },
  { name: '音乐基础训练 III', level: 3 },
  { name: '音乐概论/欣赏 I', level: 1 },
  { name: '音乐概论/音乐史 II', level: 2 },
  { name: '音乐概论/音乐史 III', level: 3 },
  { name: '音乐美学/音乐表演', level: 1 },
  { name: '音乐理论 I (乐理)', level: 1 },
  { name: '音乐理论 II (和声)', level: 2 },
  { name: '音乐理论 III (曲式分析)', level: 3 },
  { name: '基础指挥', level: 1 },
  { name: '音乐教育概论', level: 1 },
]

const ENSEMBLE_COURSES = [
  { name: '室内乐(弦乐)', subcategory: '弦乐' },
  { name: '室内乐(管乐)', subcategory: '管乐' },
  { name: '合唱', subcategory: null },
  { name: '现代乐团 I', subcategory: null, level: 1 },
  { name: '现代乐团 II', subcategory: null, level: 2 },
  { name: '交响乐团', subcategory: null },
  { name: '乐团分部排练', subcategory: null },
  { name: '小组声乐', subcategory: null },
]

const ELECTIVE_FIVE = ['声乐', '吉他', '键盘', '贝斯', '架子鼓']

const GENERAL = [
  { name: '班会' },
  { name: '体育活动' },
]

function buildCatalog(): CatalogItem[] {
  const items: CatalogItem[] = []

  for (const instrument of MAJOR_INSTRUMENTS) {
    items.push({
      name: `术科·${instrument}`,
      category: '专业课',
      subcategory: '主修',
      instrument,
      teachFormat: 'one_to_one',
      enrolMode: 'assigned',
      level: 1,
      required: true,
      durationMinutes: 45,
      weeklyFrequency: 1,
    })
  }

  for (const c of THEORY_COURSES) {
    items.push({
      name: c.name,
      category: '理论课',
      teachFormat: 'theory',
      enrolMode: 'assigned',
      level: c.level,
      required: true,
      durationMinutes: 50,
      weeklyFrequency: 1,
    })
  }

  for (const c of ENSEMBLE_COURSES) {
    items.push({
      name: c.name,
      category: '排练课',
      subcategory: c.subcategory || undefined,
      teachFormat: 'ensemble',
      enrolMode: 'assigned',
      level: (c as { level?: number }).level || 1,
      required: true,
      autoEnroll: true,
      durationMinutes: c.name.includes('交响乐团') || c.name.includes('分部') ? 110 : 50,
      weeklyFrequency: c.name.includes('交响乐团') ? 2 : 1,
      roomHint: c.name.includes('交响') || c.name.includes('合唱') || c.name.includes('分部') ? '排练厅' : undefined,
    })
  }

  for (const name of ELECTIVE_FIVE) {
    items.push({
      name: `${name}(五选一)`,
      category: '专业课',
      subcategory: '五选一',
      instrument: name,
      teachFormat: 'group',
      enrolMode: 'elective',
      level: 1,
      required: false,
      durationMinutes: 50,
      weeklyFrequency: 1,
      roomHint: name === '键盘' ? '键盘室' : '现代乐团室/架子鼓室',
    })
  }

  for (const c of GENERAL) {
    items.push({
      name: c.name,
      category: '通识课',
      teachFormat: 'general',
      enrolMode: 'assigned',
      level: 1,
      required: true,
      durationMinutes: 50,
      weeklyFrequency: 1,
    })
  }

  return items
}

async function upsertCourse(item: CatalogItem) {
  const existing = await prisma.course.findFirst({
    where: { name: item.name, category: item.category },
  })
  const data = {
    name: item.name,
    category: item.category,
    subcategory: item.subcategory || null,
    instrument: item.instrument || null,
    teachFormat: item.teachFormat,
    enrolMode: item.enrolMode,
    level: item.level,
    required: item.required,
    autoEnroll: Boolean(item.autoEnroll),
    durationMinutes: item.durationMinutes ?? null,
    weeklyFrequency: item.weeklyFrequency ?? null,
    roomHint: item.roomHint || null,
    status: 'active',
    maxStudents: item.enrolMode === 'elective' ? 20 : null,
  }
  if (existing) {
    return prisma.course.update({ where: { id: existing.id }, data })
  }
  return prisma.course.create({ data: { ...data, currentStudents: 0 } })
}

async function main() {
  // 触达 xlsx 确保种子文件存在
  const wb = XLSX.readFile(xlsxPath)
  console.log('seed sheets:', wb.SheetNames.join(', '))

  const catalog = buildCatalog()
  let created = 0
  let updated = 0
  for (const item of catalog) {
    const before = await prisma.course.findFirst({
      where: { name: item.name, category: item.category },
    })
    await upsertCourse(item)
    if (before) updated++
    else created++
  }
  console.log(JSON.stringify({ ok: true, created, updated, total: catalog.length }, null, 2))
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
