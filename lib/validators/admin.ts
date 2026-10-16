import { z } from 'zod'
import { semesterSchema } from '@/lib/validators/common'

export const gradeApproveBodySchema = z.object({
  gradeUploadIds: z.array(z.coerce.number().int().positive()).min(1),
  approve: z.boolean(),
  comment: z.string().max(500).optional(),
})

export const finalGradeBodySchema = z.object({
  studentId: z.coerce.number().int().positive(),
  courseId: z.coerce.number().int().positive(),
})

export const noticeCreateBodySchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(10000),
  category: z.string().min(1).max(50),
  department: z.string().max(100).optional(),
  imageUrl: z.string().max(500).optional(),
})

export const noticeUpdateBodySchema = z.record(z.string(), z.unknown())

export const scheduleCreateBodySchema = z.object({
  semester: semesterSchema,
  weekDay: z.coerce.number().int().min(1).max(7),
  period: z.coerce.number().int().min(1).max(20),
  courseName: z.string().min(1).max(200),
  teacherName: z.string().max(100).optional(),
  room: z.string().max(100).optional(),
  startTime: z.string().max(20).optional(),
  endTime: z.string().max(20).optional(),
  tags: z.array(z.string()).optional(),
})

export const scheduleUpdateBodySchema = z
  .object({
    weekDay: z.coerce.number().int().min(1).max(7).optional(),
    period: z.coerce.number().int().min(1).max(20).optional(),
    startTime: z.string().max(20).optional(),
    endTime: z.string().max(20).optional(),
    courseName: z.string().min(1).max(200).optional(),
    teacherName: z.string().max(100).optional(),
    room: z.string().max(100).optional(),
    tags: z.array(z.string()).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: '至少提供一个更新字段' })

export const importBodySchema = z.object({
  type: z.enum([
    'teacher',
    'student',
    'course',
    'content',
    'homepage_announcements',
    'about_roles',
    'current_season',
    'past_concerts',
  ]),
  content: z.string().min(1),
})

export const adminTeacherUpdateBodySchema = z.record(z.string(), z.unknown())
