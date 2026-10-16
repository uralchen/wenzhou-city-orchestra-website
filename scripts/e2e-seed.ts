/**
 * 幂等写入隔离 E2E 测试数据到当前 DATABASE_URL（默认 prisma/e2e.db）。
 * 不删除既有非 e2e_ 数据；可重复执行。
 */
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { resolveSeedPassword } from './seed-password'

const prisma = new PrismaClient()
const E2E_PASSWORD = process.env.E2E_PASSWORD || resolveSeedPassword()

async function ensureRole(name: string, description: string, permissions: string[]) {
  let role = await prisma.role.findUnique({ where: { name } })
  if (!role) {
    role = await prisma.role.create({ data: { name, description } })
  }
  for (const permission of permissions) {
    const existing = await prisma.rolePermission.findFirst({
      where: { roleId: role.id, permission },
    })
    if (!existing) {
      await prisma.rolePermission.create({ data: { roleId: role.id, permission } })
    }
  }
  return role
}

async function upsertUser(
  username: string,
  name: string,
  roleId: number,
  passwordHash: string
) {
  const existing = await prisma.user.findUnique({ where: { username } })
  if (existing) {
    return prisma.user.update({
      where: { username },
      data: { name, passwordHash, roleId, isActive: true },
    })
  }
  return prisma.user.create({
    data: { username, name, passwordHash, roleId, isActive: true },
  })
}

async function main() {
  const passwordHash = await bcrypt.hash(E2E_PASSWORD, 10)

  const allPerms = [
    'grades:approve',
    'users:manage',
    'enrolment:toggle',
    'enrolment:push',
    'courses:assign',
    'courses:modify',
    'notices:publish',
    'audits:view',
    'permissions:manage',
    'student_affairs:manage',
    'content:manage',
    'inquiries:view',
    'inquiries:update',
  ]

  const deanRole = await ensureRole('dean', '院长', allPerms)
  const academicRole = await ensureRole('academic_office', '教务处', [
    'grades:approve',
    'users:manage',
    'enrolment:toggle',
    'enrolment:push',
    'courses:assign',
    'courses:modify',
    'notices:publish',
    'audits:view',
    'inquiries:view',
    'inquiries:update',
  ])
  const studentAffairsRole = await ensureRole('student_affairs', '学务处', [
    'student_affairs:manage',
  ])
  await ensureRole('teacher', '教师', [])
  await ensureRole('student', '学生', ['student:view', 'student:enroll', 'student:grades'])

  const dean = await upsertUser('e2e_dean', 'E2E院长', deanRole.id, passwordHash)
  const academic = await upsertUser('e2e_academic', 'E2E教务', academicRole.id, passwordHash)
  const studentAffairs = await upsertUser(
    'e2e_student_affairs',
    'E2E学务',
    studentAffairsRole.id,
    passwordHash
  )

  let teacher = await prisma.teacher.findUnique({ where: { teacherId: 'e2e_T01' } })
  if (!teacher) {
    teacher = await prisma.teacher.create({
      data: {
        teacherId: 'e2e_T01',
        name: 'E2E教师',
        idCardLast6: '000001',
        passwordHash,
        title: '专业教师',
        department: '弦乐系',
        instrument: '小提琴',
        showOnSite: false,
      },
    })
  } else {
    teacher = await prisma.teacher.update({
      where: { teacherId: 'e2e_T01' },
      data: { passwordHash, name: 'E2E教师' },
    })
  }

  let student = await prisma.student.findUnique({ where: { studentId: 'e2e_2025001' } })
  if (!student) {
    student = await prisma.student.create({
      data: {
        studentId: 'e2e_2025001',
        name: 'E2E学生甲',
        idCardLast6: '000001',
        passwordHash,
        major: '小提琴/管弦乐',
        minor: '中提琴/管弦乐',
        elective: '室内乐',
        level: 1,
        className: 'e2e-class-a',
        status: 'active',
      },
    })
  } else {
    student = await prisma.student.update({
      where: { studentId: 'e2e_2025001' },
      data: { passwordHash, name: 'E2E学生甲', major: '小提琴/管弦乐' },
    })
  }

  let studentB = await prisma.student.findUnique({ where: { studentId: 'e2e_2025002' } })
  if (!studentB) {
    studentB = await prisma.student.create({
      data: {
        studentId: 'e2e_2025002',
        name: 'E2E学生乙',
        idCardLast6: '000002',
        passwordHash,
        major: '大提琴',
        level: 1,
        className: 'e2e-class-a',
        status: 'active',
      },
    })
  }

  let course = await prisma.course.findFirst({
    where: { name: 'E2E小提琴主修', category: '专业课' },
  })
  if (!course) {
    course = await prisma.course.create({
      data: {
        name: 'E2E小提琴主修',
        category: '专业课',
        subcategory: '主修',
        enrolMode: 'assigned',
        teachFormat: 'one_to_one',
        status: 'active',
        level: 1,
        required: true,
        autoEnroll: false,
        maxStudents: 2,
        currentStudents: 0,
        teacherId: teacher.id,
      },
    })
  } else {
    course = await prisma.course.update({
      where: { id: course.id },
      data: {
        teacherId: teacher.id,
        maxStudents: 2,
        currentStudents: 0,
        enrolMode: 'assigned',
        teachFormat: 'one_to_one',
        status: 'active',
      },
    })
  }

  let courseMinor = await prisma.course.findFirst({
    where: { name: 'E2E中提琴辅修', category: '专业课' },
  })
  if (!courseMinor) {
    courseMinor = await prisma.course.create({
      data: {
        name: 'E2E中提琴辅修',
        category: '专业课',
        subcategory: '辅修',
        enrolMode: 'assigned',
        teachFormat: 'one_to_one',
        status: 'active',
        level: 1,
        required: true,
        autoEnroll: false,
        maxStudents: 10,
        currentStudents: 0,
        teacherId: teacher.id,
      },
    })
  } else {
    courseMinor = await prisma.course.update({
      where: { id: courseMinor.id },
      data: { enrolMode: 'assigned', status: 'active' },
    })
  }

  let courseElective = await prisma.course.findFirst({
    where: { name: 'E2E室内乐四选一', category: '专业课' },
  })
  if (!courseElective) {
    courseElective = await prisma.course.create({
      data: {
        name: 'E2E室内乐四选一',
        category: '专业课',
        subcategory: '四选一',
        enrolMode: 'assigned',
        teachFormat: 'ensemble',
        status: 'active',
        level: 1,
        required: false,
        autoEnroll: false,
        maxStudents: 10,
        currentStudents: 0,
        teacherId: teacher.id,
      },
    })
  } else {
    courseElective = await prisma.course.update({
      where: { id: courseElective.id },
      data: { enrolMode: 'assigned', status: 'active' },
    })
  }

  let courseOrch = await prisma.course.findFirst({
    where: { name: 'E2E管弦乐合奏', category: '专业课' },
  })
  if (!courseOrch) {
    courseOrch = await prisma.course.create({
      data: {
        name: 'E2E管弦乐合奏',
        category: '专业课',
        subcategory: '管弦乐',
        enrolMode: 'assigned',
        teachFormat: 'ensemble',
        status: 'active',
        level: 1,
        required: false,
        autoEnroll: false,
        maxStudents: 10,
        currentStudents: 0,
        teacherId: teacher.id,
      },
    })
  } else {
    courseOrch = await prisma.course.update({
      where: { id: courseOrch.id },
      data: { enrolMode: 'assigned', status: 'active' },
    })
  }

  // 混合制：学生自选仅五选一
  let courseFive = await prisma.course.findFirst({
    where: { name: 'E2E五选一合唱', category: '实践课' },
  })
  if (!courseFive) {
    courseFive = await prisma.course.create({
      data: {
        name: 'E2E五选一合唱',
        category: '实践课',
        subcategory: '五选一',
        enrolMode: 'elective',
        teachFormat: 'group',
        status: 'active',
        level: 1,
        required: false,
        autoEnroll: false,
        maxStudents: 2,
        currentStudents: 0,
        teacherId: teacher.id,
      },
    })
  } else {
    courseFive = await prisma.course.update({
      where: { id: courseFive.id },
      data: {
        enrolMode: 'elective',
        subcategory: '五选一',
        status: 'active',
        maxStudents: 2,
        currentStudents: 0,
        teacherId: teacher.id,
      },
    })
  }

  const globalWindow = await prisma.enrolmentWindow.findFirst({
    where: { scope: 'global' },
    orderBy: { updatedAt: 'desc' },
  })
  if (globalWindow) {
    await prisma.enrolmentWindow.update({
      where: { id: globalWindow.id },
      data: {
        open: true,
        startAt: new Date(Date.now() - 86400000),
        endAt: new Date(Date.now() + 86400000 * 30),
        createdBy: academic.id,
      },
    })
  } else {
    await prisma.enrolmentWindow.create({
      data: {
        scope: 'global',
        open: true,
        startAt: new Date(Date.now() - 86400000),
        endAt: new Date(Date.now() + 86400000 * 30),
        createdBy: academic.id,
      },
    })
  }

  const pushCourseIds = JSON.stringify([
    course.id,
    courseMinor.id,
    courseElective.id,
    courseOrch.id,
    courseFive.id,
  ])
  for (const sid of [student.id, studentB.id]) {
    await prisma.pushAvailable.deleteMany({
      where: { studentId: sid, createdBy: academic.id },
    })
    await prisma.pushAvailable.create({
      data: {
        studentId: sid,
        courseIds: pushCourseIds,
        validUntil: new Date(Date.now() + 86400000 * 30),
        createdBy: academic.id,
      },
    })
  }

  let timetable = await prisma.timetable.findFirst({
    where: { courseName: 'E2E小提琴主修', semester: 'e2e-2025-fall' },
  })
  if (!timetable) {
    timetable = await prisma.timetable.create({
      data: {
        semester: 'e2e-2025-fall',
        weekDay: 1,
        period: 1,
        startTime: '09:00',
        endTime: '10:30',
        courseName: 'E2E小提琴主修',
        teacherId: teacher.id,
        teacherName: teacher.name,
        room: 'E2E-A101',
        createdBy: academic.id,
      },
    })
  }

  await prisma.studentSchedule.deleteMany({
    where: { studentId: student.id, timetableId: timetable.id },
  })
  await prisma.studentSchedule.create({
    data: {
      studentId: student.id,
      timetableId: timetable.id,
      mandatory: true,
    },
  })

  console.log(JSON.stringify({
    ok: true,
    password: E2E_PASSWORD,
    accounts: {
      dean: 'e2e_dean',
      academic: 'e2e_academic',
      studentAffairs: 'e2e_student_affairs',
      teacher: 'e2e_T01',
      student: 'e2e_2025001',
      studentB: 'e2e_2025002',
    },
    courseIds: {
      major: course.id,
      minor: courseMinor.id,
      elective: courseElective.id,
      orch: courseOrch.id,
      fiveElective: courseFive.id,
    },
    ids: {
      dean: dean.id,
      academic: academic.id,
      studentAffairs: studentAffairs.id,
      teacher: teacher.id,
      student: student.id,
      studentB: studentB.id,
    },
  }, null, 2))
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
