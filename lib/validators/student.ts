import { z } from 'zod'

export const enrollBodySchema = z.object({
  courseIds: z.array(z.coerce.number().int().positive()).min(1),
})
