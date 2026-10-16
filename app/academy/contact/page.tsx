import { Metadata } from 'next'
import Link from 'next/link'
import { ACADEMY_CONTACT } from '@/lib/academy/contact'
import AcademyPublicLayout from '@/components/academy/AcademyPublicLayout'
import AcademyContactForm from './ContactForm'

export const metadata: Metadata = {
  title: '联系我们 - 温城交乐队学院',
  description: '学院招生咨询、校区与报名联络',
}

export default function AcademyContactPage() {
  return (
    <AcademyPublicLayout>
      <div className="page-shell">
        <section className="border-b border-border bg-navy">
          <div className="container-page py-16 sm:py-20">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-brass">Contact</p>
            <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
              联系我们
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-paper/70 sm:text-lg">
              招生咨询与校区联络，欢迎与温城交乐队学院取得联系。
            </p>
          </div>
        </section>

        <section className="section-y">
          <div className="container-page">
            <div className="grid gap-12 lg:grid-cols-2">
              <div>
                <p className="eyebrow">Message</p>
                <h2 className="section-title mt-2 font-serif">招生留言</h2>
                <p className="body-muted mt-2 mb-8">填写表单，招生老师会尽快回复</p>
                <AcademyContactForm />
              </div>

              <div className="space-y-8">
                <div className="border border-border bg-surface p-6">
                  <p className="eyebrow">Details</p>
                  <h2 className="mt-2 font-serif text-xl font-semibold text-ink">学院联系方式</h2>
                  <dl className="mt-6 space-y-4 border-t border-border pt-5 text-sm">
                    <div>
                      <dt className="text-muted">地址</dt>
                      <dd className="mt-1 text-ink">{ACADEMY_CONTACT.address}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">招生咨询电话</dt>
                      <dd className="mt-1 text-ink">
                        <a href={ACADEMY_CONTACT.phoneHref} className="text-navy hover:underline">
                          {ACADEMY_CONTACT.phoneDisplay}
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">招生微信</dt>
                      <dd className="mt-1 text-ink">
                        {ACADEMY_CONTACT.wechatTeacher} {ACADEMY_CONTACT.wechatId}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">学院公众号</dt>
                      <dd className="mt-1 text-ink">{ACADEMY_CONTACT.wechatAccount}</dd>
                    </div>
                  </dl>
                </div>

                <div className="border border-border bg-paper p-6">
                  <p className="text-sm text-muted">演出购票或乐团合作？</p>
                  <Link
                    href="/contact"
                    className="mt-2 inline-flex text-sm font-medium text-navy hover:underline"
                  >
                    前往乐团联系我们 →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AcademyPublicLayout>
  )
}
