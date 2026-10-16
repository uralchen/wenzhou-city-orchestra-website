import { prisma } from '@/lib/db/prisma'

export const roleRepository = {
  findAllWithPermissions() {
    return prisma.role.findMany({
      include: { permissions: true },
      orderBy: { name: 'asc' },
    })
  },
}
