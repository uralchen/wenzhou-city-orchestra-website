import { Metadata } from 'next'
import Link from 'next/link'
import { getContentMap } from '@/lib/content-map'
import { ORCHESTRA_CONTACT } from '@/lib/orchestra/contact'
import ContactForm from './ContactForm'

type ContactSection = {
  title?: string
  description?: string
  phone?: string
  email?: string
  address?: string
  socials?: Array<{ name: string; url: string }>
}

export async function generateMetadata(): Promise<Metadata> {
  const contentMap = await getContentMap()
  const contact = contentMap.contact as ContactSection | undefined

  return {
    title: contact?.title ? `${contact.title} - 温州城交交响乐团` : '联系我们 - 温州城交交响乐团',
    description: contact?.description || '演出购票、合作洽谈与媒体联络',
  }
}

export default async function OrchestraContactPage() {
  const contentMap = await getContentMap()
  const contact = (contentMap.contact || {}) as ContactSection
  const phone = contact.phone || ORCHESTRA_CONTACT.phoneDisplay
  const email = contact.email || ORCHESTRA_CONTACT.email
  const address = contact.address || ORCHESTRA_CONTACT.address

  return (
    <div className="page-shell">
      <section className="relative overflow-hidden border-b border-border bg-ink">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(166,138,91,0.18),_transparent_55%)]" />
        <div className="relative container-page py-16 sm:py-20">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brass">Contact</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
            {contact.title || '联系我们'}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-paper/70 sm:text-lg">
            {contact.description || '演出购票、合作洽谈与媒体联络，欢迎与乐团取得联系。'}
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <p className="eyebrow">Message</p>
              <h2 className="section-title mt-2 font-serif">留言咨询</h2>
              <p className="body-muted mt-2 mb-8">购票、演出与合作相关事项，填写表单后我们会尽快回复</p>
              <ContactForm />
            </div>

            <div className="space-y-8">
              <div className="border border-border bg-surface p-6">
                <p className="eyebrow">Details</p>
                <h2 className="mt-2 font-serif text-xl font-semibold text-ink">乐团联系方式</h2>
                <dl className="mt-6 space-y-4 border-t border-border pt-5 text-sm">
                  <div>
                    <dt className="text-muted">地址</dt>
                    <dd className="mt-1 text-ink">{address}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">电话</dt>
                    <dd className="mt-1 text-ink">
                      <a href={ORCHESTRA_CONTACT.phoneHref} className="text-navy hover:underline">
                        {phone}
                      </a>
                    </dd>
                  </div>
                  {email ? (
                    <div>
                      <dt className="text-muted">邮箱</dt>
                      <dd className="mt-1 text-ink">{email}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="text-muted">公众号</dt>
                    <dd className="mt-1 text-ink">{ORCHESTRA_CONTACT.wechatAccount}</dd>
                  </div>
                </dl>
              </div>

              {contact.socials && contact.socials.length > 0 ? (
                <div className="border border-border bg-surface p-6">
                  <p className="eyebrow">More</p>
                  <h2 className="mt-2 font-serif text-xl font-semibold text-ink">相关入口</h2>
                  <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-5 text-sm">
                    {contact.socials.map((social) => {
                      const external = social.url.startsWith('http')
                      return (
                        <a
                          key={`${social.name}-${social.url}`}
                          className="text-navy underline-offset-4 hover:underline"
                          href={social.url}
                          {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                        >
                          {social.name}
                        </a>
                      )
                    })}
                  </div>
                </div>
              ) : null}

              <div className="border border-border bg-paper p-6">
                <p className="text-sm text-muted">寻找乐队学院招生信息？</p>
                <Link
                  href="/academy/contact"
                  className="mt-2 inline-flex text-sm font-medium text-navy hover:underline"
                >
                  前往学院联系我们 →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
