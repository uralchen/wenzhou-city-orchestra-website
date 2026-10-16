import { test, expect } from '@playwright/test'
import { E2E, loginAs, expectForbiddenApi } from './helpers'

test.describe('D/A 登录与权限分流', () => {
  test('院长登录成功并进入门户', async ({ page }) => {
    await loginAs(page, E2E.dean)
    await page.goto('/academy/login', { waitUntil: 'domcontentloaded' })
    await expect(page).toHaveURL(/\/academy\/(portal|admin)/, { timeout: 15_000 })
  })

  test('错误密码失败', async ({ page }) => {
    await page.goto('/academy/login')
    await page.locator('input[name="studentId"]').fill(E2E.dean)
    await page.locator('input[name="password"]').fill('wrong-password-xxx')
    await page.getByRole('button', { name: /登录/ }).click()
    await expect(page.getByText(/学号或密码错误|登录失败/)).toBeVisible({ timeout: 10_000 })
  })

  test('学生登录进入学生中心', async ({ page }) => {
    await loginAs(page, E2E.student)
    await page.goto('/academy/login', { waitUntil: 'domcontentloaded' })
    await expect(page).toHaveURL(/\/academy\/student/, { timeout: 15_000 })
  })

  test('学生直打教务 API 被拒绝', async ({ page }) => {
    await loginAs(page, E2E.student)
    await expectForbiddenApi(page, '/api/admin/inquiries')
  })

  test('未登录访问受保护页会导向登录或拒绝', async ({ page }) => {
    await page.goto('/academy/admin')
    await page.waitForTimeout(1000)
    const url = page.url()
    const blocked =
      url.includes('/academy/login') ||
      url.includes('/academy/portal') ||
      (await page.getByText(/未登录|权限|登录/).count()) > 0
    expect(blocked).toBeTruthy()
  })
})
