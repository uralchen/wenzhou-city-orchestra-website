import { z } from 'zod'

const FORBIDDEN_CONTENT_KEYS = [
  'students',
  'teachers',
  'courses',
  'grades',
  'permissions',
  'roles',
  'enrollments',
] as const

export const contentMapBodySchema = z
  .record(z.string(), z.unknown())
  .refine((body) => !Array.isArray(body), { message: '内容格式无效' })
  .superRefine((body, ctx) => {
    for (const key of Object.keys(body)) {
      if (FORBIDDEN_CONTENT_KEYS.includes(key as (typeof FORBIDDEN_CONTENT_KEYS)[number])) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `不允许在 content-map 中存储业务数据: ${key}`,
        })
      }
    }
  })

export const notificationListQuerySchema = z.object({
  category: z.string().max(50).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
})

export const notificationCreateBodySchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(10000),
  department: z.string().max(100).optional(),
  category: z.string().max(50).optional(),
  imageUrl: z.string().max(500).optional(),
})
