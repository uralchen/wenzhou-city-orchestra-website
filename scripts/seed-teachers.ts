import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { resolveSeedPassword } from './seed-password'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding teachers...')
  const data = [
    { teacherId: 'T2025001', name: '王小明', title: '副教授', department: '器乐系', instrument: '小提琴', bio: '旅欧演奏家，擅长室内乐与重奏。', photo: '', showOnSite: true, tags: '专业课老师,乐团老师' },
    { teacherId: 'T2025002', name: '李晓雅', title: '讲师', department: '理论系', instrument: '和声学', bio: '主讲基础乐理、和声写作。', photo: '', showOnSite: true, tags: '理论课老师,班主任' },
    { teacherId: 'T2025003', name: '张天羽', title: '教授', department: '指挥系', instrument: '管弦乐指挥', bio: '乐团常任指挥，拥有丰富排练经验。', photo: '', showOnSite: true, tags: '乐团老师,合唱老师' }
  ]

  const hash = await bcrypt.hash(resolveSeedPassword(), 10)
  for (const t of data) {
    await prisma.teacher.upsert({
      where: { teacherId: t.teacherId },
      update: {},
      create: { ...t, idCardLast6: '000000', passwordHash: hash }
    })
  }
  console.log('Done.')
}

main().finally(() => prisma.$disconnect())


