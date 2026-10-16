import { revalidatePath } from 'next/cache'
import { contentMapRepository } from '@/lib/repositories/content-map.repository'
import { canManageContent } from '@/lib/permissions'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

const PUBLIC_PATHS = [
  '/',
  '/about',
  '/concerts',
  '/musicians',
  '/partners',
  '/media',
  '/contact',
  '/academy',
  '/academy/contact',
  '/teachers',
]

export const contentMapService = {
  async get() {
    return contentMapRepository.read()
  },

  async save(actor: Actor, body: unknown) {
    if (!canManageContent(actor.role, actor.permissions)) {
      throw ServiceError.forbidden('需要内容管理权限')
    }

    await contentMapRepository.write(body)
    for (const path of PUBLIC_PATHS) {
      revalidatePath(path)
    }
    return { saved: true }
  },
}
