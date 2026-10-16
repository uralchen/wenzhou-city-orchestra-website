/**
 * 集成层闭环验证：直接走 Prisma + service，不 Mock 持久化。
 * 用法: DATABASE_URL=file:./e2e.db npx tsx scripts/integration-closed-loops.ts
 */
import { PrismaClient } from '@prisma/client'
import { gradeService } from '../lib/services/grade.service'
import { studentPortalService } from '../lib/services/student-portal.service'
import { inquiryService } from '../lib/services/inquiry.service'
import { adminMockService } from '../lib/services/admin.service'
import type { Actor } from '../lib/services/types'

const prisma = new PrismaClient()
const results: { name: string; status: string; detail?: string }[] = []

function ok(name: string, detail?: string) {
  results.push({ name, status: 'PASS-INTEGRATION', detail })
  console.log(`PASS-INTEGRATION  ${name}${detail ? ` — ${detail}` : ''}`)
}
function fail(name: string, detail: string) {
  results.push({ name, status: 'FAIL', detail })
  console.error(`FAIL  ${name} — ${detail}`)
}

async function actorForUser(username: string): Promise<Actor> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { username },
    include: { role: { include: { permissions: true } } },
  })
  return {
    id: String(user.id),
    role: user.role?.name || 'admin',
    permissions: user.role?.permissions.map((p) => p.permission) || [],
    studentId: user.username,
    name: user.name,
  }
}

async function actorForTeacher(teacherId: string): Promise<Actor> {
  const t = await prisma.teacher.findUniqueOrThrow({ where: { teacherId } })
  return {
    id: String(t.id),
    role: 'teacher',
    permissions: [],
    studentId: t.teacherId,
    name: t.name,
  }
}

async function actorForStudent(studentId: string): Promise<Actor> {
  const s = await prisma.student.findUniqueOrThrow({ where: { studentId } })
  return {
    id: String(s.id),
    role: 'student',
    permissions: [],
    studentId: s.studentId,
    name: s.name,
  }
}

async function testInquiry() {
  const name = 'C-inquiry-persist'
  try {
    const marker = `INT-INQ-${Date.now()}`
    const created = await inquiryService.submit({
      source: 'ACADEMY',
      category: 'ACADEMY_ADMISSION',
      name: marker,
      phone: '13700000001',
      email: null,
      subject: '集成测试',
      message: `${marker} message`,
    })
    const row = await prisma.inquiry.findUnique({ where: { id: created.id } })
    if (!row || row.source !== 'ACADEMY') throw new Error('source 未正确保存')
    const students = await prisma.student.count({ where: { name: marker } })
    if (students > 0) throw new Error('报名/咨询不应创建学籍')
    const academic = await actorForUser('e2e_academic')
    const list = await inquiryService.list(academic, {
      page: 1,
      pageSize: 50,
      search: marker,
    })
    if (!list.items.some((i) => i.name === marker)) throw new Error('教务列表未读到')
    const teacher = await actorForTeacher('e2e_T01')
    let denied = false
    try {
      await inquiryService.list(teacher, { page: 1, pageSize: 10 })
    } catch {
      denied = true
    }
    if (!denied) throw new Error('教师应无权查看咨询')
    ok(name, created.id)
  } catch (e) {
    fail(name, e instanceof Error ? e.message : String(e))
  }
}

async function testGrades() {
  const name = 'H-grades-publish'
  try {
    const student = await prisma.student.findUniqueOrThrow({ where: { studentId: 'e2e_2025001' } })
    const course = await prisma.course.findFirstOrThrow({ where: { name: 'E2E小提琴主修' } })
    const teacher = await actorForTeacher('e2e_T01')
    const academic = await actorForUser('e2e_academic')
    const score = 91

    const existingEnroll = await prisma.enrollment.findFirst({
      where: { studentId: student.id, courseId: course.id },
    })
    if (!existingEnroll) {
      await prisma.enrollment.create({ data: { studentId: student.id, courseId: course.id } })
    }

    const { upload } = await gradeService.submitUpload(teacher, {
      studentId: student.id,
      courseId: course.id,
      score,
      type: 'final',
    })
    await gradeService.batchApprove(academic, {
      gradeUploadIds: [upload.id],
      approve: true,
      comment: 'integration',
    })
    const studentActor = await actorForStudent('e2e_2025001')
    const published = await gradeService.getPublishedForStudent(studentActor)
    if (!published.items.some((i) => i.grade === score && i.name.includes('小提琴'))) {
      throw new Error(`学生端未读到真实成绩: ${JSON.stringify(published.items)}`)
    }
    const pdf = await gradeService.exportStudentPdf(studentActor)
    if (!pdf.content.includes(String(score))) throw new Error('PDF 内容仍为假数据')
    ok(name, `score=${score}`)
  } catch (e) {
    fail(name, e instanceof Error ? e.message : String(e))
  }
}

async function testEnrolment() {
  const name = 'F-enrolment-capacity'
  try {
    const academic = await actorForUser('e2e_academic')
    const studentA = await actorForStudent('e2e_2025001')
    const studentB = await actorForStudent('e2e_2025002')
    // 混合制：容量测试须用五选一自选课
    const course = await prisma.course.findFirstOrThrow({ where: { name: 'E2E五选一合唱' } })
    await prisma.course.update({
      where: { id: course.id },
      data: { enrolMode: 'elective', subcategory: '五选一', status: 'active' },
    })

    await adminMockService.setEnrolmentWindow(academic, {
      scope: 'global',
      open: true,
      startAt: new Date(Date.now() - 3600_000).toISOString(),
      endAt: new Date(Date.now() + 86400_000).toISOString(),
    })

    const s1 = await prisma.student.findUniqueOrThrow({ where: { studentId: 'e2e_2025001' } })
    const s2 = await prisma.student.findUniqueOrThrow({ where: { studentId: 'e2e_2025002' } })
    await adminMockService.pushAvailable(academic, {
      studentIds: [s1.id, s2.id],
      courseIds: [course.id],
    })

    // 清除两人全部五选一报名，避免互斥干扰
    await prisma.enrollment.deleteMany({
      where: {
        studentId: { in: [s1.id, s2.id] },
        course: { OR: [{ enrolMode: 'elective' }, { subcategory: { contains: '五选一' } }] },
      },
    })
    await prisma.enrollment.deleteMany({
      where: { courseId: course.id, studentId: { in: [s1.id, s2.id] } },
    })
    await prisma.course.update({
      where: { id: course.id },
      data: { currentStudents: 0, maxStudents: 1 },
    })

    const r1 = await studentPortalService.submitEnroll(studentA, [course.id])
    if (!r1.saved) throw new Error('学生甲选课失败')

    let blocked = false
    try {
      await studentPortalService.submitEnroll(studentB, [course.id])
    } catch {
      blocked = true
    }
    if (!blocked) throw new Error('容量满时学生乙仍选课成功')

    // 关闭窗口后拒绝
    await adminMockService.setEnrolmentWindow(academic, { scope: 'global', open: false })
    let windowBlocked = false
    try {
      await studentPortalService.submitEnroll(studentA, [course.id])
    } catch {
      windowBlocked = true
    }
    // reopen for other tests
    await adminMockService.setEnrolmentWindow(academic, {
      scope: 'global',
      open: true,
      startAt: new Date(Date.now() - 3600_000).toISOString(),
      endAt: new Date(Date.now() + 86400_000).toISOString(),
    })
    await prisma.course.update({
      where: { id: course.id },
      data: { maxStudents: 2 },
    })

    if (!windowBlocked) throw new Error('窗口关闭后仍允许选课')
    ok(name, 'capacity+window')
  } catch (e) {
    fail(name, e instanceof Error ? e.message : String(e))
  }
}

async function testHybridElective() {
  const name = 'F-hybrid-elective-only'
  try {
    const academic = await actorForUser('e2e_academic')
    const student = await actorForStudent('e2e_2025001')
    const assigned = await prisma.course.findFirstOrThrow({ where: { name: 'E2E小提琴主修' } })
    const elective = await prisma.course.findFirstOrThrow({ where: { name: 'E2E五选一合唱' } })
    const s = await prisma.student.findUniqueOrThrow({ where: { studentId: 'e2e_2025001' } })

    await prisma.course.update({
      where: { id: assigned.id },
      data: { enrolMode: 'assigned', status: 'active' },
    })
    await prisma.course.update({
      where: { id: elective.id },
      data: { enrolMode: 'elective', subcategory: '五选一', status: 'active', maxStudents: 20 },
    })
    await adminMockService.setEnrolmentWindow(academic, {
      scope: 'global',
      open: true,
      startAt: new Date(Date.now() - 3600_000).toISOString(),
      endAt: new Date(Date.now() + 86400_000).toISOString(),
    })
    await adminMockService.pushAvailable(academic, {
      studentIds: [s.id],
      courseIds: [assigned.id, elective.id],
    })
    await prisma.enrollment.deleteMany({
      where: {
        studentId: s.id,
        course: { OR: [{ enrolMode: 'elective' }, { subcategory: { contains: '五选一' } }] },
      },
    })

    let assignedBlocked = false
    try {
      await studentPortalService.submitEnroll(student, [assigned.id])
    } catch (e) {
      assignedBlocked = e instanceof Error && e.message.includes('教务分配')
    }
    if (!assignedBlocked) throw new Error('分配课不应允许学生自选')

    const available = await studentPortalService.getAvailable(student)
    if (available.available.some((c) => c.name === 'E2E小提琴主修')) {
      throw new Error('可选列表不应出现分配课')
    }
    if (!available.available.some((c) => c.name === 'E2E五选一合唱')) {
      throw new Error('可选列表应出现五选一')
    }

    const r = await studentPortalService.submitEnroll(student, [elective.id])
    if (!r.saved) throw new Error('五选一选课失败')
    ok(name, 'assigned blocked + elective ok')
  } catch (e) {
    fail(name, e instanceof Error ? e.message : String(e))
  }
}

async function testUploadPreviewConfirm() {
  const name = 'E-upload-preview-confirm'
  try {
    const actor = await actorForUser('e2e_student_affairs')
    const { studentUploadService } = await import('../lib/services/student-upload.service')
    const sid = `e2e_imp_${Date.now()}`
    const XLSX = await import('xlsx')
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.aoa_to_sheet([
      ['学号', '姓名', '专业', '班级'],
      [sid, '导入预览生', '小提琴', 'e2e-imp'],
      ['e2e_2025001', '重复学号生', '大提琴', 'e2e-imp'],
    ])
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer
    const file = new File([buf], 'e2e-students.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })

    const preview = await studentUploadService.preview(actor, file)
    if (preview.mode !== 'preview') throw new Error('应为 preview 模式')
    if (!preview.matchedColumns.includes('studentId') || !preview.matchedColumns.includes('name')) {
      throw new Error('列匹配失败')
    }
    if (preview.summary.duplicates < 1) throw new Error('应检出重复学号')
    const before = await prisma.student.count({ where: { studentId: sid } })
    if (before !== 0) throw new Error('预览不应写库')

    const payload = preview.payload as Record<string, string>[]
    const confirm = await studentUploadService.confirm(
      actor,
      payload.filter((r) => r.studentId === sid)
    )
    if ((confirm.report?.created || 0) < 1) throw new Error('确认导入未创建')
    const after = await prisma.student.findUnique({ where: { studentId: sid } })
    if (!after) throw new Error('确认后应落库')
    ok(name, `created=${confirm.report.created}`)
  } catch (e) {
    fail(name, e instanceof Error ? e.message : String(e))
  }
}

async function testGradeRejectReason() {
  const name = 'H-grade-reject-reason'
  try {
    const student = await prisma.student.findUniqueOrThrow({ where: { studentId: 'e2e_2025001' } })
    const course = await prisma.course.findFirstOrThrow({ where: { name: 'E2E中提琴辅修' } })
    const teacher = await actorForTeacher('e2e_T01')
    const academic = await actorForUser('e2e_academic')
    if (!(await prisma.enrollment.findFirst({ where: { studentId: student.id, courseId: course.id } }))) {
      await prisma.enrollment.create({
        data: { studentId: student.id, courseId: course.id, source: 'import' },
      })
    }
    const { upload } = await gradeService.submitUpload(teacher, {
      studentId: student.id,
      courseId: course.id,
      score: 66,
      type: 'daily',
    })
    await gradeService.batchApprove(academic, {
      gradeUploadIds: [upload.id],
      approve: false,
      comment: '分数偏低请复核',
    })
    const row = await prisma.gradeUpload.findUniqueOrThrow({ where: { id: upload.id } })
    if (row.approved || !row.approvedBy || row.comment !== '分数偏低请复核') {
      throw new Error('驳回状态或原因不正确')
    }
    ok(name, `uploadId=${upload.id}`)
  } catch (e) {
    fail(name, e instanceof Error ? e.message : String(e))
  }
}

async function testConcurrentEnrol() {
  const name = 'F-enrolment-concurrent'
  try {
    const academic = await actorForUser('e2e_academic')
    const course = await prisma.course.create({
      data: {
        name: `E2E并发课-${Date.now()}`,
        category: '实践课',
        subcategory: '五选一',
        enrolMode: 'elective',
        status: 'active',
        level: 1,
        required: false,
        autoEnroll: false,
        maxStudents: 1,
        currentStudents: 0,
      },
    })
    const s1 = await prisma.student.findUniqueOrThrow({ where: { studentId: 'e2e_2025001' } })
    const s2 = await prisma.student.findUniqueOrThrow({ where: { studentId: 'e2e_2025002' } })
    // 清除五选一报名，避免互斥导致两人皆失败
    await prisma.enrollment.deleteMany({
      where: {
        studentId: { in: [s1.id, s2.id] },
        course: { OR: [{ enrolMode: 'elective' }, { subcategory: { contains: '五选一' } }] },
      },
    })
    await adminMockService.pushAvailable(academic, {
      studentIds: [s1.id, s2.id],
      courseIds: [course.id],
    })
    await adminMockService.setEnrolmentWindow(academic, { scope: 'global', open: true })

    const a1 = await actorForStudent('e2e_2025001')
    const a2 = await actorForStudent('e2e_2025002')
    const settled = await Promise.allSettled([
      studentPortalService.submitEnroll(a1, [course.id]),
      studentPortalService.submitEnroll(a2, [course.id]),
    ])
    const successes = settled.filter((s) => s.status === 'fulfilled').length
    const count = await prisma.enrollment.count({ where: { courseId: course.id } })
    const courseRow = await prisma.course.findUniqueOrThrow({ where: { id: course.id } })
    if (count > 1 || courseRow.currentStudents > 1) {
      throw new Error(`并发超额: enrollments=${count} current=${courseRow.currentStudents} ok=${successes}`)
    }
    ok(name, `successes=${successes} enrollments=${count}`)
  } catch (e) {
    fail(name, e instanceof Error ? e.message : String(e))
  }
}

async function testTimetable() {
  const name = 'G-student-timetable'
  try {
    const student = await actorForStudent('e2e_2025001')
    const data = await studentPortalService.getTimetable(student)
    if (!data.items.some((i) => i.name.includes('E2E小提琴'))) {
      throw new Error(`课表无 E2E 数据: ${JSON.stringify(data.items)}`)
    }
    ok(name, `items=${data.items.length}`)
  } catch (e) {
    fail(name, e instanceof Error ? e.message : String(e))
  }
}

async function main() {
  await testInquiry()
  await testGrades()
  await testEnrolment()
  await testHybridElective()
  await testConcurrentEnrol()
  await testTimetable()
  await testUploadPreviewConfirm()
  await testGradeRejectReason()

  const failed = results.filter((r) => r.status === 'FAIL')
  console.log('\n--- summary ---')
  console.log(JSON.stringify({ total: results.length, failed: failed.length, results }, null, 2))
  await prisma.$disconnect()
  if (failed.length) process.exit(1)
}

main().catch(async (e) => {
  console.error(e)
  await prisma.$disconnect()
  process.exit(1)
})
