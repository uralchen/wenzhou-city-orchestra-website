import { prisma } from '@/lib/db/prisma'

const publicTeacherSelect = {
  id: true,
  teacherId: true,
  name: true,
  title: true,
  department: true,
  instrument: true,
  bio: true,
  photo: true,
  tags: true,
} as const

export async function getPublicTeachers(limit?: number) {
  try {
    return await prisma.teacher.findMany({
      where: { showOnSite: true },
      orderBy: { createdAt: 'desc' },
      ...(typeof limit === 'number' ? { take: limit } : {}),
      select: publicTeacherSelect,
    })
  } catch (error) {
    console.error('Error fetching public teachers:', error)
    return []
  }
}

export async function getPublicTeacher(idOrTeacherId: string) {
  const numericId = Number(idOrTeacherId)
  const byNumericId = Number.isInteger(numericId) && numericId > 0

  try {
    return await prisma.teacher.findFirst({
      where: {
        showOnSite: true,
        OR: [
          ...(byNumericId ? [{ id: numericId }] : []),
          { teacherId: idOrTeacherId },
        ],
      },
      select: {
        ...publicTeacherSelect,
        courses: {
          select: { id: true, name: true, category: true },
          orderBy: { name: 'asc' },
        },
      },
    })
  } catch (error) {
    console.error('Error fetching public teacher:', error)
    return null
  }
}

export function splitTeacherTags(tags?: string | null) {
  if (!tags) return []
  return tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
}
