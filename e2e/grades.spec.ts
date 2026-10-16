import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import { E2E, loginAs } from './helpers'

const prisma = new PrismaClient()

test.describe('H 成绩录入审核查询闭环', () => {
  test('教师提交 → 教务通过 → 学生可见真实成绩', async ({ page }) => {
    const student = await prisma.student.findUniqueOrThrow({ where: { studentId: E2E.student } })
    const teacher = await prisma.teacher.findUniqueOrThrow({ where: { teacherId: E2E.teacher } })
    const course = await prisma.course.findFirstOrThrow({ where: { name: 'E2E小提琴主修' } })

    const existing = await prisma.enrollment.findFirst({
      where: { studentId: student.id, courseId: course.id },
    })
    if (!existing) {
      await prisma.enrollment.create({ data: { studentId: student.id, courseId: course.id } })
    }

    const score = 88 + (Date.now() % 10)
    await loginAs(page, E2E.teacher)
    const submit = await page.request.post('/api/teacher/grade', {
      data: {
        studentId: student.id,
        courseId: course.id,
        score,
        type: 'final',
      },
    })
    expect(submit.ok()).toBeTruthy()

    const pending = await prisma.gradeUpload.findFirst({
      where: {
        studentId: student.id,
        courseId: course.id,
        teacherId: teacher.id,
        score,
        uploaded: true,
        approved: false,
        approvedBy: null,
      },
      orderBy: { createdAt: 'desc' },
    })
    expect(pending).toBeTruthy()

    await loginAs(page, E2E.academic)
    const approve = await page.request.post('/api/admin/grades/approve', {
      data: {
        gradeUploadIds: [pending!.id],
        approve: true,
        comment: 'E2E通过',
      },
    })
    expect(approve.ok()).toBeTruthy()

    await loginAs(page, E2E.student)
    await page.goto('/academy/student/grades')
    await expect(page.getByText(String(score)).first()).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('E2E小提琴主修').first()).toBeVisible()
  })

  test('驳回后 approvedBy 有值', async ({ page }) => {
    const student = await prisma.student.findUniqueOrThrow({ where: { studentId: E2E.student } })
    const teacher = await prisma.teacher.findUniqueOrThrow({ where: { teacherId: E2E.teacher } })
    const course = await prisma.course.findFirstOrThrow({ where: { name: 'E2E中提琴辅修' } })

    await loginAs(page, E2E.teacher)
    const res = await page.request.post('/api/teacher/grade', {
      data: { studentId: student.id, courseId: course.id, score: 70, type: 'midterm' },
    })
    expect(res.ok()).toBeTruthy()

    const pending = await prisma.gradeUpload.findFirst({
      where: {
        studentId: student.id,
        courseId: course.id,
        teacherId: teacher.id,
        type: 'midterm',
        approved: false,
        approvedBy: null,
      },
      orderBy: { createdAt: 'desc' },
    })
    expect(pending).toBeTruthy()

    await loginAs(page, E2E.academic)
    const reject = await page.request.post('/api/admin/grades/approve', {
      data: { gradeUploadIds: [pending!.id], approve: false, comment: 'E2E驳回' },
    })
    expect(reject.ok()).toBeTruthy()

    const rejected = await prisma.gradeUpload.findUnique({ where: { id: pending!.id } })
    expect(rejected?.approved).toBe(false)
    expect(rejected?.approvedBy).not.toBeNull()
    expect(rejected?.comment).toContain('E2E驳回')

    await loginAs(page, E2E.teacher)
    await page.goto('/academy/teacher/grades')
    await expect(page.getByText('已驳回').first()).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText(/E2E驳回/).first()).toBeVisible()
  })
})

test.afterAll(async () => {
  await prisma.$disconnect()
})
