import { test, expect } from '@playwright/test'
import { E2E, loginAs } from './helpers'

test.describe('J/K 公告与上传安全', () => {
  test('公告权限与上传安全（单会话串行）', async ({ page }) => {
    await loginAs(page, E2E.dean)

    const title = `E2E公告-${Date.now()}`
    const create = await page.request.post('/api/admin/notices', {
      data: {
        title,
        content: 'E2E公告内容',
        category: 'public',
        department: '教务处',
      },
    })
    expect(create.ok()).toBeTruthy()

    const ok = await page.request.post('/api/upload', {
      multipart: {
        file: {
          name: '../../evil.png',
          mimeType: 'image/png',
          buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        },
      },
    })
    expect(ok.ok()).toBeTruthy()
    const json = await ok.json()
    const url = json.data?.url || json.url || ''
    expect(url).toBeTruthy()
    expect(url).not.toContain('..')
    expect(String(url)).toMatch(/^\/uploads\//)

    const deniedType = await page.request.post('/api/upload', {
      multipart: {
        file: {
          name: 'shell.php',
          mimeType: 'application/x-php',
          buffer: Buffer.from('<?php echo 1;'),
        },
      },
    })
    expect(deniedType.ok()).toBeFalsy()

    await loginAs(page, E2E.student)
    const deniedNotice = await page.request.post('/api/admin/notices', {
      data: { title: '非法', content: 'x', category: 'public' },
    })
    expect([401, 403]).toContain(deniedNotice.status())

    const deniedUpload = await page.request.post('/api/upload', {
      multipart: {
        file: {
          name: 'x.png',
          mimeType: 'image/png',
          buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47]),
        },
      },
    })
    expect([401, 403]).toContain(deniedUpload.status())
  })
})
