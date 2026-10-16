import { notificationRepository } from '@/lib/repositories/notification.repository'

export const notificationService = {
  list(params: { category?: string | null; limit?: number }) {
    return notificationRepository.findMany(params)
  },

  create(input: {
    title: string
    content: string
    department?: string
    category?: string
    imageUrl?: string
  }) {
    return notificationRepository.create({
      title: input.title,
      content: input.content,
      department: input.department,
      category: input.category ?? 'student',
      imageUrl: input.imageUrl,
    })
  },

  markRead(id: number) {
    return notificationRepository.markRead(id)
  },
}
