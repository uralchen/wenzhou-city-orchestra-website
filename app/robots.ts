import type { MetadataRoute } from 'next'

const siteUrl = (process.env.NEXTAUTH_URL || 'http://localhost:3000').replace(/\/$/, '')

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/academy/admin',
          '/academy/student',
          '/academy/teacher',
          '/academy/student-affairs',
          '/academy/login',
          '/api/',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
