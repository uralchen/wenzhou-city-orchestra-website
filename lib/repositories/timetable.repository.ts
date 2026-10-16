import { prisma } from '@/lib/db/prisma'
import type { Prisma } from '@prisma/client'

export const timetableRepository = {
  findMany(where: Prisma.TimetableWhereInput) {
    return prisma.timetable.findMany({
      where,
      orderBy: [{ weekDay: 'asc' }, { period: 'asc' }],
    })
  },

  findById(id: number) {
    return prisma.timetable.findUnique({ where: { id } })
  },

  create(data: Prisma.TimetableUncheckedCreateInput) {
    return prisma.timetable.create({ data })
  },

  createMany(data: Prisma.TimetableCreateManyInput[]) {
    return prisma.timetable.createMany({ data })
  },

  update(id: number, data: Prisma.TimetableUpdateInput) {
    return prisma.timetable.update({ where: { id }, data })
  },

  delete(id: number) {
    return prisma.timetable.delete({ where: { id } })
  },
}
