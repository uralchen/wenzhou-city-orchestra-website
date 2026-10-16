import { prisma } from '@/lib/db/prisma'
import type { Prisma, Teacher } from '@prisma/client'

export const teacherRepository = {
  count(where: Prisma.TeacherWhereInput) {
    return prisma.teacher.count({ where })
  },

  findMany(params: {
    where: Prisma.TeacherWhereInput
    skip: number
    take: number
  }) {
    return prisma.teacher.findMany({
      where: params.where,
      orderBy: { createdAt: 'desc' },
      skip: params.skip,
      take: params.take,
    })
  },

  findByTeacherId(teacherId: string) {
    return prisma.teacher.findUnique({ where: { teacherId } })
  },

  findById(id: number) {
    return prisma.teacher.findUnique({ where: { id } })
  },

  create(data: Prisma.TeacherCreateInput) {
    return prisma.teacher.create({ data })
  },

  update(id: number, data: Prisma.TeacherUpdateInput) {
    return prisma.teacher.update({ where: { id }, data })
  },

  delete(id: number) {
    return prisma.teacher.delete({ where: { id } })
  },
}

export type { Teacher }
