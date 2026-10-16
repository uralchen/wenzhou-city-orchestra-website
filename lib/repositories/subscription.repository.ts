import { prisma } from '@/lib/db/prisma'

export const subscriptionRepository = {
  findByEmail(email: string) {
    return prisma.subscription.findUnique({ where: { email } })
  },

  create(email: string) {
    return prisma.subscription.create({
      data: { email, status: 'active' },
    })
  },

  reactivate(email: string) {
    return prisma.subscription.update({
      where: { email },
      data: { status: 'active', updatedAt: new Date() },
    })
  },

  unsubscribe(email: string) {
    return prisma.subscription.update({
      where: { email },
      data: { status: 'unsubscribed', updatedAt: new Date() },
    })
  },
}
