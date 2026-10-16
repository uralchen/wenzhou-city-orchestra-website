import { test, expect } from '@playwright/test'
import { E2E, loginAs } from './helpers'

test.describe('E/I 学务建档与请假', () => {
  test('新建学生并持久化', async ({ page }) => {
    const sid = `e2e_tmp_${Date.now()}`
    await loginAs(page, E2E.studentAffairs)
    const create = await page.request.post('/api/student-affairs/students', {
      data: {
        studentId: sid,
        name: '临时E2E学生',
        idCardLast6: '998877',
        password: E2E.password,
        major: '小提琴',
        status: 'active',
      },
    })
    if (!create.ok()) {
      const body = await create.json().catch(() => ({}))
      throw new Error(`create student failed: ${create.status()} ${JSON.stringify(body)}`)
    }

    const list = await page.request.get('/api/student-affairs/students?search=' + encodeURIComponent(sid))
    expect(list.ok()).toBeTruthy()
    const json = await list.json()
    const items = json.data?.students || json.data?.items || json.students || json.items || []
    const found = Array.isArray(items)
      ? items.some((s: { studentId?: string }) => s.studentId === sid)
      : false
    expect(found).toBeTruthy()

    // 重复学号应失败
    const dup = await page.request.post('/api/student-affairs/students', {
      data: {
        studentId: sid,
        name: '重复',
        idCardLast6: '998877',
        password: E2E.password,
      },
    })
    expect(dup.ok()).toBeFalsy()
  })

  test('请假审批状态可保存', async ({ page }) => {
    await loginAs(page, E2E.studentAffairs)
    const students = await page.request.get('/api/student-affairs/students?search=e2e_2025001')
    const sj = await students.json()
    const items = sj.data?.students || sj.data?.items || sj.students || sj.items || []
    const student = items.find((s: { studentId?: string }) => s.studentId === E2E.student) || items[0]
    if (!student) {
      test.skip()
      return
    }

    const create = await page.request.post('/api/student-affairs/leaves', {
      data: {
        studentId: student.id,
        reason: 'E2E请假测试',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 86400000).toISOString(),
      },
    })
    expect(create.ok()).toBeTruthy()
    const created = await create.json()
    const leaveId = created.data?.id || created.data?.leave?.id || created.id
    expect(leaveId).toBeTruthy()

    const approve = await page.request.patch(`/api/student-affairs/leaves/${leaveId}`, {
      data: { status: 'approved', reviewNote: 'E2E同意' },
    })
    // 兼容 PUT
    const ok = approve.ok() || (await page.request.put(`/api/student-affairs/leaves/${leaveId}`, {
      data: { status: 'approved', reviewNote: 'E2E同意' },
    })).ok()
    expect(ok).toBeTruthy()
  })
})
