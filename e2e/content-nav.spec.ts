import { test, expect } from '@playwright/test'
import { E2E, loginAs } from './helpers'
import fs from 'fs'
import path from 'path'

test.describe('A/B 导航与内容地图', () => {
  test('官网关键公开页可达', async ({ page }) => {
    for (const p of ['/', '/concerts', '/musicians', '/partners', '/media', '/contact', '/academy', '/academy/contact', '/academy/apply']) {
      const res = await page.goto(p)
      expect(res?.ok() || res?.status() === 304).toBeTruthy()
    }
  })

  test('兼容重定向不循环', async ({ page }) => {
    for (const p of ['/login', '/admin', '/teacher', '/student']) {
      const res = await page.goto(p, { waitUntil: 'domcontentloaded' })
      expect(res?.status()).toBeLessThan(400)
      expect(page.url()).not.toMatch(/\/login\/login/)
    }
  })

  test('内容地图保存后文件持久化（院长）', async ({ page }) => {
    await loginAs(page, E2E.dean)
    const getRes = await page.request.get('/api/content-map')
    expect(getRes.ok()).toBeTruthy()
    const current = await getRes.json()
    const data = current.data || current
    const marker = `e2e-${Date.now()}`
    const original = structuredClone(data)
    const patched = { ...data, _e2eProbe: marker }
    const save = await page.request.post('/api/content-map', { data: patched })
    expect(save.ok()).toBeTruthy()

    const filePath = path.join(process.cwd(), 'data', 'content-map.json')
    const raw = fs.readFileSync(filePath, 'utf8')
    expect(raw).toContain(marker)

    // 还原，避免污染内容
    await page.request.post('/api/content-map', { data: original })

    await loginAs(page, E2E.teacher)
    const denied = await page.request.post('/api/content-map', { data: patched })
    expect([401, 403]).toContain(denied.status())
  })

  test('内容地图编辑页提示即时发布', async ({ page }) => {
    await loginAs(page, E2E.dean)
    await page.goto('/academy/admin/content-map')
    await expect(page.getByText(/即时发布/).first()).toBeVisible({ timeout: 20_000 })
  })
})
