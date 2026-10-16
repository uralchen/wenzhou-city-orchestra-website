'use client'

import { usePathname } from 'next/navigation'
import AcademyPortalLayout from '@/components/academy/AcademyPortalLayout'
import AcademyPublicLayout from '@/components/academy/AcademyPublicLayout'
import { isPortalRoute } from '@/lib/academy/navigation'

export default function AcademyLayoutClient({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname() || ''

  if (isPortalRoute(pathname)) {
    return <AcademyPortalLayout>{children}</AcademyPortalLayout>
  }

  return <AcademyPublicLayout>{children}</AcademyPublicLayout>
}
