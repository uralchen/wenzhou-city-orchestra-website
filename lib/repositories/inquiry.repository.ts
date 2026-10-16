import { prisma } from '@/lib/db/prisma'
import type { InquiryCategory, InquirySource, InquiryStatus, Prisma } from '@prisma/client'

export type InquiryListFilters = {
  search?: string
  status?: InquiryStatus
  category?: InquiryCategory
  source?: InquirySource
  skip: number
  take: number
}

function buildWhere(filters: Omit<InquiryListFilters, 'skip' | 'take'>): Prisma.InquiryWhereInput {
  const where: Prisma.InquiryWhereInput = {}

  if (filters.status) where.status = filters.status
  if (filters.category) where.category = filters.category
  if (filters.source) where.source = filters.source

  if (filters.search?.trim()) {
    const q = filters.search.trim()
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
      { phone: { contains: q } },
      { subject: { contains: q } },
      { message: { contains: q } },
    ]
  }

  return where
}

export const inquiryRepository = {
  create(data: Prisma.InquiryCreateInput) {
    return prisma.inquiry.create({ data })
  },

  findById(id: string) {
    return prisma.inquiry.findUnique({
      where: { id },
      include: {
        assignedTo: { select: { id: true, username: true, name: true } },
      },
    })
  },

  findMany(filters: InquiryListFilters) {
    const where = buildWhere(filters)
    return prisma.inquiry.findMany({
      where,
      skip: filters.skip,
      take: filters.take,
      orderBy: { createdAt: 'desc' },
      include: {
        assignedTo: { select: { id: true, username: true, name: true } },
      },
    })
  },

  count(filters: Omit<InquiryListFilters, 'skip' | 'take'>) {
    return prisma.inquiry.count({ where: buildWhere(filters) })
  },

  countNew() {
    return prisma.inquiry.count({ where: { status: 'NEW' } })
  },

  update(id: string, data: Prisma.InquiryUpdateInput) {
    return prisma.inquiry.update({
      where: { id },
      data,
      include: {
        assignedTo: { select: { id: true, username: true, name: true } },
      },
    })
  },
}
