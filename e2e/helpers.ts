import { expect, type Page } from '@playwright/test'

export const E2E = {
  password: process.env.E2E_PASSWORD || process.env.SEED_PASSWORD || '123456',
  dean: 'e2e_dean',
  academic: 'e2e_academic',
  studentAffairs: 'e2e_student_affairs',
  teacher: 'e2e_T01',
  student: 'e2e_2025001',
  studentB: 'e2e_2025002',
}

async function sessionOk(page: Page) {
  const res = await page.request.get('/api/auth/session')
  if (!res.ok()) return false
  const json = await res.json().catch(() => null)
  return Boolean(json?.user)
}

/**
 * 优先 Credentials API 建会话。会话可用即返回（API 测试足够）；
 * 需要门户分流的用例会自行 page.goto。
 */
export async function loginAs(page: Page, username: string, password = E2E.password) {
  await page.context().clearCookies()

  for (let attempt = 0; attempt < 3; attempt++) {
    const csrfRes = await page.request.get('/api/auth/csrf')
    const csrfJson = await csrfRes.json()
    const signIn = await page.request.post('/api/auth/callback/credentials', {
      form: {
        csrfToken: csrfJson.csrfToken,
        studentId: username,
        password,
        json: 'true',
        redirect: 'false',
      },
    })

    if (signIn.status() === 429) {
      await page.waitForTimeout(500 * (attempt + 1))
      continue
    }

    if ((signIn.ok() || [200, 302].includes(signIn.status())) && (await sessionOk(page))) {
      return
    }

    await page.waitForTimeout(200)
  }

  // 最后兜底 UI（仍失败则抛出明确错误）
  await page.goto('/academy/login', { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="studentId"]').waitFor({ state: 'visible', timeout: 15_000 })
  await page.locator('input[name="studentId"]').fill('')
  await page.locator('input[name="studentId"]').fill(username)
  await page.locator('input[name="password"]').fill(password)
  await page.getByRole('button', { name: /登录/ }).click()
  const leftLogin = await page
    .waitForURL((url) => !url.pathname.includes('/academy/login'), { timeout: 15_000 })
    .then(() => true)
    .catch(() => false)
  if (!leftLogin && !(await sessionOk(page))) {
    throw new Error(`loginAs failed for ${username}`)
  }
}

export async function expectForbiddenApi(page: Page, path: string, method = 'GET') {
  const response = await page.request.fetch(path, { method })
  expect([401, 403]).toContain(response.status())
}
