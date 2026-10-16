import type { MetadataRoute } from 'next'
import { getPublicTeachers } from '@/lib/academy/public-teachers'

const siteUrl = (process.env.NEXTAUTH_URL || 'http://localhost:3000').replace(/\/$/, '')

const publicPaths = [
  '/',
  '/about',
  '/concerts',
  '/musicians',
  '/media',
  '/partners',
  '/contact',
  '/academy',
  '/academy/about',
  '/academy/teachers',
  '/academy/apply',
  '/academy/contact',
  '/announcements',
  '/privacy',
  '/terms',
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date()
  const staticPages = publicPaths.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified,
    changeFrequency: (path === '/' ? 'weekly' : 'monthly') as 'weekly' | 'monthly',
    priority: path === '/' ? 1 : 0.7,
  }))

  const teachers = await getPublicTeachers()
  const teacherPages = teachers.map((teacher) => ({
    url: `${siteUrl}/academy/teachers/${teacher.id}`,
    lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  return [...staticPages, ...teacherPages]
}
