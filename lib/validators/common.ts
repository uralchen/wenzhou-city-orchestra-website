import { z } from 'zod'

export const semesterSchema = z.string().min(1).max(50)

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
})

export const listSearchQuerySchema = paginationQuerySchema.extend({
  search: z.string().max(200).optional().default(''),
  status: z.string().max(50).optional().default(''),
})

export const leaveListQuerySchema = paginationQuerySchema.extend({
  status: z.string().max(50).optional().default(''),
  studentId: z.string().max(50).optional().default(''),
})

export const rewardListQuerySchema = paginationQuerySchema.extend({
  type: z.string().max(50).optional().default(''),
  studentId: z.string().max(50).optional().default(''),
})

export const teacherListQuerySchema = z.object({
  q: z.string().max(200).optional().default(''),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export const noticeListQuerySchema = paginationQuerySchema.extend({
  isPinned: z.enum(['true', 'false']).optional(),
})

export const semesterBodySchema = z.object({
  semester: semesterSchema.default('2025-spring'),
})

export const courseIdBodySchema = z.object({
  courseId: z.coerce.number().int().positive(),
})
