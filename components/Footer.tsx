import Link from 'next/link'
import Image from 'next/image'
import { ORCHESTRA_CONTACT } from '@/lib/orchestra/contact'

export default function Footer() {
  return (
    <footer className="border-t border-border bg-ink text-paper">
      <div className="container-page py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="mb-4 flex items-center gap-3">
              <Image
                src="/images/logo.png"
                alt="温州城交交响乐团"
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 rounded-sm object-cover"
              />
              <div>
                <h3 className="font-serif text-xl font-semibold">温州城交交响乐团</h3>
                <p className="text-sm text-paper/60">让交响乐在温州扎根</p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-paper/70">
              致力于呈现高品质交响乐演出，为观众提供专业的艺术体验，并与温城交乐队学院共同传承音乐文化。
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-paper/50">快速链接</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-paper/75 hover:text-paper">
                  首页
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-paper/75 hover:text-paper">
                  乐团介绍
                </Link>
              </li>
              <li>
                <Link href="/concerts" className="text-paper/75 hover:text-paper">
                  演出公告
                </Link>
              </li>
              <li>
                <Link href="/musicians" className="text-paper/75 hover:text-paper">
                  乐团成员
                </Link>
              </li>
              <li>
                <Link href="/academy" className="text-paper/75 hover:text-paper">
                  乐队学院
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-paper/75 hover:text-paper">
                  联系我们
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-paper/50">联系我们</h4>
            <ul className="space-y-3 text-sm text-paper/75">
              <li>{ORCHESTRA_CONTACT.address}</li>
              <li>
                <a href={ORCHESTRA_CONTACT.phoneHref} className="hover:text-paper">
                  {ORCHESTRA_CONTACT.phoneDisplay}
                </a>
              </li>
              <li>公众号 {ORCHESTRA_CONTACT.wechatAccount}</li>
              <li>
                <Link href="/academy/contact" className="hover:text-paper">
                  学院招生联系 →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-sm text-paper/50 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} 温州城交交响乐团. 保留所有权利.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-paper">
              隐私政策
            </Link>
            <Link href="/terms" className="hover:text-paper">
              服务条款
            </Link>
            <Link href="/contact" className="hover:text-paper">
              联系我们
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
