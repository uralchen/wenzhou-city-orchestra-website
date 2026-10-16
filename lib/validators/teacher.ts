import { z } from 'zod'

export const gradeUploadBodySchema = z.object({
  studentId: z.coerce.number().int().positive(),
  courseId: z.coerce.number().int().positive(),
  score: z.coerce.number().min(0).max(100),
  type: z.string().max(50).optional(),
})

export const updateCourseBodySchema = z.object({
  courseId: z.coerce.number().int().positive(),
  schedule: z.record(z.string(), z.unknown()),
})

export const teacherUpsertBodySchema = z.object({
  teacherId: z.string().min(1).max(50).optional(),
  name: z.string().min(1).max(100).optional(),
  title: z.string().max(100).nullable().optional(),
  department: z.string().max(100).nullable().optional(),
  instrument: z.string().max(100).nullable().optional(),
  bio: z.string().max(5000).nullable().optional(),
  photo: z.string().max(500).nullable().optional(),
  showOnSite: z.union([z.boolean(), z.string()]).optional(),
  tags: z.union([z.string(), z.array(z.string())]).optional(),
  idCardLast6: z.string().max(6).optional(),
  password: z.string().min(6).max(100).optional(),
})

export const teacherCreateBodySchema = teacherUpsertBodySchema.extend({
  teacherId: z.string().min(1).max(50),
  name: z.string().min(1).max(100),
})

export const teacherUpdateBodySchema = teacherUpsertBodySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: '至少提供一个更新字段' })

export const teacherDeleteBodySchema = z.object({
  reason: z.string().max(500).optional(),
})
