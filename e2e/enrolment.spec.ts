import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import { E2E, loginAs } from './helpers'

const prisma = new PrismaClient()

test.describe('F 选课闭环', () => {
  test('窗口关闭时 API 拒绝选课', async ({ page }) => {
    const academic = await prisma.user.findUniqueOrThrow({ where: { username: E2E.academic } })
    const global = await prisma.enrolmentWindow.findFirst({ where: { scope: 'global' } })
    if (global) {
      await prisma.enrolmentWindow.update({ where: { id: global.id }, data: { open: false } })
    } else {
      await prisma.enrolmentWindow.create({
        data: { scope: 'global', open: false, createdBy: academic.id },
      })
    }

    const course = await prisma.course.findFirstOrThrow({ where: { name: 'E2E五选一合唱' } })
    await loginAs(page, E2E.student)
    const res = await page.request.post('/api/student/enroll', {
      data: { courseIds: [course.id] },
    })
    expect(res.ok()).toBeFalsy()

    await prisma.enrolmentWindow.updateMany({
      where: { scope: 'global' },
      data: { open: true },
    })
  })

  test('分配课不可自选，五选一可选', async ({ page }) => {
    await prisma.enrolmentWindow.updateMany({
      where: { scope: 'global' },
      data: { open: true },
    })
    const assigned = await prisma.course.findFirstOrThrow({ where: { name: 'E2E小提琴主修' } })
    const elective = await prisma.course.findFirstOrThrow({ where: { name: 'E2E五选一合唱' } })
    await prisma.course.update({
      where: { id: elective.id },
      data: { enrolMode: 'elective', subcategory: '五选一', status: 'active', maxStudents: 20 },
    })
    const student = await prisma.student.findUniqueOrThrow({ where: { studentId: E2E.student } })
    await prisma.enrollment.deleteMany({
      where: {
        studentId: student.id,
        course: { OR: [{ enrolMode: 'elective' }, { subcategory: { contains: '五选一' } }] },
      },
    })

    await loginAs(page, E2E.student)
    const denied = await page.request.post('/api/student/enroll', {
      data: { courseIds: [assigned.id] },
    })
    expect(denied.ok()).toBeFalsy()

    const okRes = await page.request.post('/api/student/enroll', {
      data: { courseIds: [elective.id] },
    })
    expect(okRes.ok()).toBeTruthy()
    const json = await okRes.json()
    expect(json.success).toBeTruthy()
  })

  test('教务可更新选课窗口', async ({ page }) => {
    await loginAs(page, E2E.academic)
    const res = await page.request.post('/api/admin/enrolment-window', {
      data: {
        scope: 'global',
        open: true,
        startAt: new Date(Date.now() - 3600_000).toISOString(),
        endAt: new Date(Date.now() + 7 * 86400_000).toISOString(),
      },
    })
    expect(res.ok()).toBeTruthy()
    const json = await res.json()
    expect(json.success).toBeTruthy()
  })
})

test.afterAll(async () => {
  await prisma.$disconnect()
})
