import { z } from 'zod'

const inquirySourceSchema = z.enum(['WEBSITE', 'ACADEMY', 'CONCERT', 'VENUE', 'PARTNER'])
const inquiryCategorySchema = z.enum([
  'GENERAL',
  'ACADEMY_ADMISSION',
  'CONCERT',
  'VENUE_RENTAL',
  'MEDIA',
  'SPONSORSHIP',
])
const inquiryStatusSchema = z.enum(['NEW', 'CONTACTED', 'FOLLOWING', 'COMPLETED', 'ARCHIVED'])

export const inquirySubmitBodySchema = z
  .object({
    source: inquirySourceSchema,
    category: inquiryCategorySchema,
    name: z.string().min(1, '姓名不能为空').max(100),
    phone: z.string().max(30).optional().nullable(),
    email: z.string().email('请输入有效邮箱').optional().nullable(),
    subject: z.string().max(200).optional().nullable(),
    message: z.string().min(1, '留言不能为空').max(10000),
    turnstileToken: z.string().optional(),
  })
  .refine((data) => Boolean(data.phone?.trim() || data.email?.trim()), {
    message: '请提供电话或邮箱',
  })

export const inquiryListQuerySchema = z.object({
  search: z.string().max(200).optional(),
  status: inquiryStatusSchema.optional(),
  category: inquiryCategorySchema.optional(),
  source: inquirySourceSchema.optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export const inquiryUpdateBodySchema = z
  .object({
    status: inquiryStatusSchema.optional(),
    assignedToId: z.coerce.number().int().positive().nullable().optional(),
    notes: z.string().max(5000).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: '至少提供一个更新字段',
  })

export const inquiryRouteIdSchema = z.string().min(1)
