import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"
import { resolveSeedPassword } from "./seed-password"

const prisma = new PrismaClient()

async function main() {
  // 清空现有数据（按外键依赖顺序删除）
  await prisma.gradeUpload.deleteMany()
  await prisma.pushAvailable.deleteMany()
  await prisma.studentSchedule.deleteMany()
  await prisma.enrollment.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.leaveRequest.deleteMany()
  await prisma.rewardRecord.deleteMany()
  await prisma.course.deleteMany()
  await prisma.student.deleteMany()
  await prisma.teacher.deleteMany()
  await prisma.timetable.deleteMany()
  await prisma.studentNotice.deleteMany()
  await prisma.scheduleSnapshot.deleteMany()
  await prisma.officialSchedule.deleteMany()
  await prisma.inquiry.deleteMany()
  await prisma.auditLog.deleteMany()
  await prisma.rolePermission.deleteMany()
  await prisma.user.deleteMany()
  await prisma.role.deleteMany()

  // 创建角色和权限
  const deanRole = await prisma.role.create({
    data: { name: 'dean', description: '院长' }
  })

  const devopsRole = await prisma.role.create({
    data: { name: 'devops', description: '开发运维' }
  })

  const academicRole = await prisma.role.create({
    data: { name: 'academic_office', description: '教务处' }
  })

  const academicAssistantRole = await prisma.role.create({
    data: { name: 'academic_assistant', description: '教务助理' }
  })

  const teacherRole = await prisma.role.create({
    data: { name: 'teacher', description: '教师' }
  })

  const studentRole = await prisma.role.create({
    data: { name: 'student', description: '学生' }
  })

  const adminRole = await prisma.role.create({
    data: { name: 'admin', description: '管理员' }
  })

  const studentAffairsRole = await prisma.role.create({
    data: { name: 'student_affairs', description: '学务处' }
  })

  // 创建权限
  const permissions = [
    'grades:approve', 'users:manage', 'enrolment:toggle', 'enrolment:push',
    'courses:assign', 'courses:modify', 'notices:publish', 'audits:view',
    'permissions:manage', 'student_affairs:manage', 'content:manage',
    'inquiries:view', 'inquiries:update',
  ]

  // 为院长添加所有权限
  for (const permission of permissions) {
    await prisma.rolePermission.create({
      data: {
        roleId: deanRole.id,
        permission: permission
      }
    })
  }

  // 为devops添加所有权限
  for (const permission of permissions) {
    await prisma.rolePermission.create({
      data: {
        roleId: devopsRole.id,
        permission: permission
      }
    })
  }

  // 为academic_office添加教务权限
  const academicPermissions = ['grades:approve', 'users:manage', 'enrolment:toggle', 'enrolment:push', 'courses:assign', 'courses:modify', 'notices:publish', 'audits:view', 'inquiries:view', 'inquiries:update']
  for (const permission of academicPermissions) {
    await prisma.rolePermission.create({
      data: {
        roleId: academicRole.id,
        permission: permission
      }
    })
  }

  // 为student_affairs添加学务权限
  await prisma.rolePermission.create({
    data: {
      roleId: studentAffairsRole.id,
      permission: 'student_affairs:manage'
    }
  })

  const adminPermissions = ['inquiries:view', 'inquiries:update', 'audits:view']
  for (const permission of adminPermissions) {
    await prisma.rolePermission.create({
      data: {
        roleId: adminRole.id,
        permission,
      },
    })
  }

  // 为学生添加基本权限
  const studentPermissions = ['student:view', 'student:enroll', 'student:grades']
  for (const permission of studentPermissions) {
    await prisma.rolePermission.create({
      data: {
        roleId: studentRole.id,
        permission: permission
      }
    })
  }

  // 创建测试账号
  const hashedPassword = await bcrypt.hash(resolveSeedPassword(), 10)
  
  // 创建院长账号
  const deanUser = await prisma.user.create({
    data: {
      username: 'dean',
      name: '院长',
      passwordHash: hashedPassword,
      role: {
        connect: { id: deanRole.id }
      },
      tags: '院长,指挥'
    }
  })

  // 创建开发运维账号
  const devopsUser = await prisma.user.create({
    data: {
      username: 'devops',
      name: '开发运维',
      passwordHash: hashedPassword,
      role: {
        connect: { id: devopsRole.id }
      },
      tags: '开发,运维'
    }
  })

  // 创建教务处账号
  const academicUser = await prisma.user.create({
    data: {
      username: 'academic',
      name: '教务处',
      passwordHash: hashedPassword,
      role: {
        connect: { id: academicRole.id }
      },
      tags: '教务处'
    }
  })

  // 创建学务处账号
  const studentAffairsUser = await prisma.user.create({
    data: {
      username: 'student_affairs',
      name: '学务处',
      passwordHash: hashedPassword,
      role: {
        connect: { id: studentAffairsRole.id }
      },
      tags: '学务处'
    }
  })

  // 创建教师账号
  const teacherUser = await prisma.user.create({
    data: {
      username: 'teacher',
      name: '教师',
      passwordHash: hashedPassword,
      role: {
        connect: { id: teacherRole.id }
      },
      tags: '教师'
    }
  })

  // 创建学生账号
  const studentUser = await prisma.user.create({
    data: {
      username: 'student',
      name: '学生',
      passwordHash: hashedPassword,
      role: {
        connect: { id: studentRole.id }
      },
      tags: '学生'
    }
  })

  // 创建学生档案（用于学号登录）
  await prisma.student.create({
    data: {
      studentId: '2025001',
      name: '陈俊昊',
      idCardLast6: '123456',
      passwordHash: hashedPassword,
      major: '小提琴',
      level: 1,
      status: 'active',
    }
  })

  // 创建教师档案（用于工号登录）
  await prisma.teacher.create({
    data: {
      teacherId: 'T01',
      name: '陈俊豪',
      idCardLast6: '123456',
      passwordHash: hashedPassword,
      title: '专业教师',
      department: '弦乐系',
      instrument: '小提琴',
      showOnSite: true,
    }
  })

  // 创建管理员账号（兼容登录页提示）
  await prisma.user.create({
    data: {
      username: 'admin',
      name: '管理员',
      passwordHash: hashedPassword,
      role: {
        connect: { id: adminRole.id }
      },
      tags: '管理员'
    }
  })

  console.log("数据库清理完成！")
  console.log("测试账号已创建（密码为 SEED_PASSWORD，开发环境未设置时为 123456）：")
  console.log("- 院长: dean")
  console.log("- 开发运维: devops")
  console.log("- 教务处: academic")
  console.log("- 学务处: student_affairs")
  console.log("- 教师: teacher 或 T01")
  console.log("- 学生: student 或 2025001")
  console.log("- 管理员: admin")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })