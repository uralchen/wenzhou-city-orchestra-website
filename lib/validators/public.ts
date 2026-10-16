import { z } from 'zod'

export const subscribeBodySchema = z.object({
  email: z
    .string()
    .min(1, '邮箱地址不能为空')
    .email('请输入有效的邮箱地址')
    .transform((value) => value.toLowerCase().trim()),
  turnstileToken: z.string().optional(),
})

export const applyBodySchema = z.object({
  name: z.string().min(1).max(100),
  phone: z.string().min(1).max(30),
  email: z.string().email().optional().nullable(),
  interestMajor: z.string().min(1).max(100),
  message: z.string().max(2000).optional().nullable(),
})
