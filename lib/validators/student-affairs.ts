import { z } from 'zod'

export const leaveCreateBodySchema = z.object({
  studentId: z.coerce.number().int().positive(),
  reason: z.string().min(1).max(1000),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  attachment: z.string().max(500).optional(),
})

export const leaveReviewBodySchema = z.object({
  status: z.enum(['approved', 'rejected']),
  reviewNote: z.string().max(500).optional(),
})

export const studentCreateBodySchema = z.object({
  studentId: z.string().min(1).max(50),
  name: z.string().min(1).max(100),
  idCardLast6: z.string().length(6),
  password: z.string().min(6).max(100),
  gender: z.string().max(20).optional(),
  major: z.string().max(100).optional(),
  minor: z.string().max(100).optional(),
  className: z.string().max(100).optional(),
  admissionYear: z.coerce.number().int().min(1900).max(2100).optional().nullable(),
  status: z.string().max(50).optional(),
  contactPhone: z.string().max(30).optional(),
  address: z.string().max(500).optional(),
  notes: z.string().max(2000).optional(),
})

export const studentUpdateBodySchema = studentCreateBodySchema
  .partial()
  .extend({
    password: z.string().min(6).max(100).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: '至少提供一个更新字段' })

export const studentNoticeCreateBodySchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(10000),
  isPinned: z.boolean().optional(),
  expireAt: z.string().optional().nullable(),
})

export const studentNoticeUpdateBodySchema = z
  .object({
    title: z.string().min(1).max(200).optional(),
    content: z.string().min(1).max(10000).optional(),
    isPinned: z.boolean().optional(),
    expireAt: z.union([z.string(), z.null()]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: '至少提供一个更新字段' })

export const rewardCreateBodySchema = z.object({
  studentId: z.coerce.number().int().positive(),
  type: z.enum(['reward', 'punishment']),
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(2000),
  file: z.string().max(500).optional(),
  date: z.string().min(1),
})

export const rewardUpdateBodySchema = rewardCreateBodySchema.partial().extend({
  date: z.string().min(1).optional(),
})
