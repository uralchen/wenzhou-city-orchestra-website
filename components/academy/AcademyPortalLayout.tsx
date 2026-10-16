'use client'

import AcademySidebar, {
  AcademyPortalHeader,
  useAcademyPortalLayout,
} from '@/components/academy/AcademySidebar'

export default function AcademyPortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { mobileOpen, openMobileMenu, closeMobileMenu } = useAcademyPortalLayout()

  return (
    <div className="portal-shell min-h-screen">
      <AcademySidebar mobileOpen={mobileOpen} onMobileClose={closeMobileMenu} />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <AcademyPortalHeader onMenuClick={openMobileMenu} />
        <main className="w-full flex-1">{children}</main>
      </div>
    </div>
  )
}
