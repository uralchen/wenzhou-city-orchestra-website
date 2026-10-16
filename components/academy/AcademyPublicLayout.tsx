import Link from 'next/link'
import AcademyPublicHeader from '@/components/academy/AcademyPublicHeader'
import { ACADEMY_CONTACT } from '@/lib/academy/contact'

export default function AcademyPublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <AcademyPublicHeader />

      <div className="flex-1">{children}</div>

      <footer className="mt-16 border-t border-border bg-navy text-paper">
        <div className="container-page py-12">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            <div>
              <h3 className="mb-3 font-serif text-lg font-semibold">温城交乐队学院</h3>
              <p className="text-sm leading-relaxed text-paper/65">
                致力于培养优秀的音乐人才，传承和发扬交响乐文化。
              </p>
            </div>
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-paper/50">
                快速链接
              </h3>
              <div className="space-y-2 text-sm">
                <Link href="/academy" className="block text-paper/70 hover:text-paper">
                  学院首页
                </Link>
                <Link href="/academy/about" className="block text-paper/70 hover:text-paper">
                  学院介绍
                </Link>
                <Link href="/academy/apply" className="block text-paper/70 hover:text-paper">
                  招生报名
                </Link>
                <Link href="/academy/contact" className="block text-paper/70 hover:text-paper">
                  联系我们
                </Link>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-paper/50">
                联系方式
              </h3>
              <div className="space-y-2 text-sm text-paper/70">
                <p>
                  <a href={ACADEMY_CONTACT.phoneHref} className="hover:text-paper">
                    {ACADEMY_CONTACT.phoneDisplay}
                  </a>
                </p>
                <p>
                  微信 {ACADEMY_CONTACT.wechatTeacher} {ACADEMY_CONTACT.wechatId}
                </p>
                <p>公众号 {ACADEMY_CONTACT.wechatAccount}</p>
                <p>{ACADEMY_CONTACT.address}</p>
              </div>
            </div>
          </div>
          <div className="mt-10 border-t border-white/10 pt-6 text-center text-sm text-paper/45">
            <p>&copy; {new Date().getFullYear()} 温州城交交响乐团学院. 保留所有权利.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
