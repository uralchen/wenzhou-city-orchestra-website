import bcrypt from 'bcryptjs'
import { prisma } from '../lib/db/prisma'

async function main() {
  const password = process.env.ADMIN_PASSWORD || process.env.SEED_PASSWORD
  if (!password || password === '123456' || password.length < 8) {
    throw new Error('请设置至少 8 位的 ADMIN_PASSWORD 或 SEED_PASSWORD，且不能为 123456')
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const usernames = ['dean', 'devops', 'academic', 'assistant', 'admin', 'teacher', 'student', 'student_affairs']

  const users = await prisma.user.updateMany({
    where: { username: { in: usernames } },
    data: { passwordHash },
  })
  const students = await prisma.student.updateMany({ data: { passwordHash } })
  const teachers = await prisma.teacher.updateMany({ data: { passwordHash } })

  console.log(`已更新后台账号 ${users.count} 个、学生 ${students.count} 个、教师 ${teachers.count} 个。请使用新密码登录。`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
