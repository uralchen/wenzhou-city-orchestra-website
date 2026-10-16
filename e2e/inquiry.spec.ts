import { test, expect } from '@playwright/test'
import { E2E, loginAs } from './helpers'

test.describe('C 咨询线索闭环', () => {
  test('学院联系表单提交后教务可见', async ({ page }) => {
    const marker = `E2E咨询-${Date.now()}`
    await page.goto('/academy/contact')
    const form = page.locator('form').first()
    await form.locator('input').nth(0).fill(marker)
    await form.locator('input[type="email"]').fill('e2e@example.com')
    await form.locator('input[type="tel"]').fill('13800138000')
    const select = form.locator('select')
    if (await select.count()) {
      await select.selectOption({ index: 1 })
    }
    await form.locator('textarea').fill(`${marker} 招生咨询测试`)
    await form.getByRole('button', { name: /发送|提交/ }).click()
    await expect(page.getByText(/感谢您的留言|成功|已提交/)).toBeVisible({ timeout: 15_000 })

    await loginAs(page, E2E.academic)
    await page.goto('/academy/admin/inquiries')
    // 列表可能分页，同时用 API 校验持久化
    const api = await page.request.get('/api/admin/inquiries?search=' + encodeURIComponent(marker))
    expect(api.ok()).toBeTruthy()
    const json = await api.json()
    const items = json.data?.items || json.items || []
    expect(items.some((i: { name?: string; message?: string }) => i.name === marker || (i.message || '').includes(marker))).toBeTruthy()
  })

  test('报名 API 创建线索但不建学籍', async ({ page, request }) => {
    const marker = `E2E报名-${Date.now()}`
    const before = await request.post('/api/inquiries', {
      data: {
        source: 'ACADEMY',
        category: 'ACADEMY_ADMISSION',
        name: marker,
        phone: '13900139000',
        email: 'apply-e2e@example.com',
        subject: '小提琴',
        message: `${marker} 意向报名`,
      },
    })
    expect(before.ok()).toBeTruthy()
    const body = await before.json()
    expect(body.success).toBeTruthy()

    await loginAs(page, E2E.studentAffairs)
    const studentsRes = await page.request.get(
      '/api/student-affairs/students?search=' + encodeURIComponent(marker)
    )
    if (studentsRes.ok()) {
      const json = await studentsRes.json()
      const items = json.data?.items || json.items || []
      expect(items.filter((s: { name?: string }) => s.name === marker).length).toBe(0)
    }
  })

  test('未授权角色无法读咨询列表', async ({ page }) => {
    await loginAs(page, E2E.teacher)
    const res = await page.request.get('/api/admin/inquiries')
    expect([401, 403]).toContain(res.status())
  })
})
