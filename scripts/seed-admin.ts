import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { resolveSeedPassword } from './seed-password'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting admin system seed...')

  // Create roles
  const deanRole = await prisma.role.upsert({
    where: { name: 'dean' },
    update: {},
    create: {
      name: 'dean',
      description: '院长 - 最高权限'
    }
  })

  const devopsRole = await prisma.role.upsert({
    where: { name: 'devops' },
    update: {},
    create: {
      name: 'devops',
      description: '开发/运维 - 系统级权限'
    }
  })

  const academicOfficeRole = await prisma.role.upsert({
    where: { name: 'academic_office' },
    update: {},
    create: {
      name: 'academic_office',
      description: '教务处 - 教学管理权限'
    }
  })

  const academicAssistantRole = await prisma.role.upsert({
    where: { name: 'academic_assistant' },
    update: {},
    create: {
      name: 'academic_assistant',
      description: '教务助理 - 日常任务权限'
    }
  })

  const teacherRole = await prisma.role.upsert({
    where: { name: 'teacher' },
    update: {},
    create: {
      name: 'teacher',
      description: '教师 - 课程相关权限'
    }
  })

  const studentRole = await prisma.role.upsert({
    where: { name: 'student' },
    update: {},
    create: {
      name: 'student',
      description: '学生 - 基础权限'
    }
  })

  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: {
      name: 'admin',
      description: '管理员 - 基础管理权限'
    }
  })

  // Create permissions
  const permissions = [
    'admin:dashboard',
    'enrolment:toggle',
    'enrolment:push',
    'courses:assign',
    'courses:modify',
    'users:manage',
    'grades:approve',
    'grades:modify',
    'notices:publish',
    'audits:view',
    'content:manage',
    'permissions:manage',
    'backup:export',
    'inquiries:view',
    'inquiries:update',
    'student_affairs:manage',
  ]

  // Assign permissions to roles
  for (const permission of permissions) {
    // Dean gets all permissions
    await prisma.rolePermission.create({
      data: { roleId: deanRole.id, permission }
    }).catch(() => {}) // Ignore if already exists

    // DevOps gets system permissions
    if (['admin:dashboard', 'users:manage', 'audits:view', 'backup:export', 'permissions:manage'].includes(permission)) {
      await prisma.rolePermission.create({
        data: { roleId: devopsRole.id, permission }
      }).catch(() => {}) // Ignore if already exists
    }

    // Academic Office gets teaching permissions
    if (['admin:dashboard', 'enrolment:toggle', 'enrolment:push', 'courses:assign', 'courses:modify', 'users:manage', 'grades:approve', 'notices:publish', 'audits:view', 'content:manage', 'inquiries:view', 'inquiries:update'].includes(permission)) {
      await prisma.rolePermission.create({
        data: { roleId: academicOfficeRole.id, permission }
      }).catch(() => {}) // Ignore if already exists
    }

    // Academic Assistant gets limited permissions
    if (['admin:dashboard', 'grades:approve', 'notices:publish', 'audits:view'].includes(permission)) {
      await prisma.rolePermission.create({
        data: { roleId: academicAssistantRole.id, permission }
      }).catch(() => {}) // Ignore if already exists
    }
  }

  const defaultHash = await bcrypt.hash(resolveSeedPassword(), 10)

  const deanUser = await prisma.user.upsert({
    where: { username: 'dean' },
    update: {},
    create: {
      username: 'dean',
      name: '院长',
      email: 'dean@wenzhou-orchestra.com',
      phone: '0577-88888888',
      passwordHash: defaultHash,
      roleId: deanRole.id,
      tags: '院长,最高权限',
      isActive: true
    }
  })

  const devopsUser = await prisma.user.upsert({
    where: { username: 'devops' },
    update: {},
    create: {
      username: 'devops',
      name: '开发部门',
      email: 'devops@wenzhou-orchestra.com',
      phone: '0577-88888889',
      passwordHash: defaultHash,
      roleId: devopsRole.id,
      tags: '开发,运维',
      isActive: true
    }
  })

  const academicOfficeUser = await prisma.user.upsert({
    where: { username: 'academic' },
    update: {},
    create: {
      username: 'academic',
      name: '教务处',
      email: 'academic@wenzhou-orchestra.com',
      phone: '0577-88888890',
      passwordHash: defaultHash,
      roleId: academicOfficeRole.id,
      tags: '教务处,教学管理',
      isActive: true
    }
  })

  const academicAssistantUser = await prisma.user.upsert({
    where: { username: 'assistant' },
    update: {},
    create: {
      username: 'assistant',
      name: '教务助理',
      email: 'assistant@wenzhou-orchestra.com',
      phone: '0577-88888891',
      passwordHash: defaultHash,
      roleId: academicAssistantRole.id,
      tags: '教务助理,日常任务',
      isActive: true
    }
  })

  // Create global enrolment window
  await prisma.enrolmentWindow.create({
    data: {
      scope: 'global',
      open: true,
      startAt: new Date('2024-01-15T00:00:00Z'),
      endAt: new Date('2024-12-31T23:59:59Z'),
      createdBy: academicOfficeUser.id
    }
  }).catch(() => {}) // Ignore if already exists

  // Create grade ratios
  await prisma.gradeRatio.create({
    data: {
      isGlobal: true,
      dailyRatio: 0.2,   // 20%
      midtermRatio: 0.3, // 30%
      finalRatio: 0.5    // 50%
    }
  }).catch(() => {}) // Ignore if already exists

  // Create audit logs for initial setup
  await prisma.auditLog.create({
    data: {
      actorId: deanUser.id,
      action: 'CREATE_SYSTEM',
      entity: 'System',
      entityId: '1',
      detail: '系统初始化完成',
      ip: '127.0.0.1'
    }
  })

  await prisma.auditLog.create({
    data: {
      actorId: academicOfficeUser.id,
      action: 'CREATE_ENROLMENT_WINDOW',
      entity: 'EnrolmentWindow',
      entityId: '1',
      detail: '创建全局选课窗口',
      ip: '127.0.0.1'
    }
  })

  console.log('✅ Admin system seed completed!')
  console.log('📋 Created users:')
  console.log('  - 院长 (dean / SEED_PASSWORD)')
  console.log('  - 开发部门 (devops / SEED_PASSWORD)')
  console.log('  - 教务处 (academic / SEED_PASSWORD)')
  console.log('  - 教务助理 (assistant / SEED_PASSWORD)')
  console.log('🔐 All users have role-based permissions')
  console.log('📊 Global enrolment window is open')
  console.log('⚖️ Grade ratios configured (20% daily, 30% midterm, 50% final)')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
