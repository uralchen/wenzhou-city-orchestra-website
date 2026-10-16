'use client'

import { usePathname } from 'next/navigation'
import Navbar from './Navbar'
import Footer from './Footer'

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  // 学院公开壳自带顶栏/页脚；乐团 /contact 走主站导航
  const useOrchestraChrome = !!pathname && !pathname.startsWith('/academy')

  return (
    <>
      {useOrchestraChrome && <Navbar />}
      <main className="min-h-screen bg-paper text-ink">{children}</main>
      {useOrchestraChrome && <Footer />}
    </>
  )
}
