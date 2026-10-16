import { Metadata } from 'next'

export const metadata: Metadata = {
  title: '隐私政策 - 温州城交交响乐团',
  description: '温州城交交响乐团网站隐私政策',
}

export default function PrivacyPage() {
  return (
    <div className="page-shell">
      <section className="border-b border-border bg-ink">
        <div className="container-page py-16 sm:py-20">
          <p className="eyebrow text-brass">Legal</p>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
            隐私政策
          </h1>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page max-w-3xl">
          <div className="space-y-10 text-ink/80">
            <p className="leading-relaxed">
              温州城交交响乐团（以下简称「我们」）重视您的隐私保护。本政策说明我们如何收集、使用和保护您的个人信息。
            </p>
            <section className="border-t border-border pt-8">
              <h2 className="font-serif text-xl font-semibold text-ink">信息收集</h2>
              <p className="mt-4 leading-relaxed">
                我们可能收集您主动提供的信息，例如报名申请、订阅演出信息时填写的姓名、邮箱、联系方式等。
              </p>
            </section>
            <section className="border-t border-border pt-8">
              <h2 className="font-serif text-xl font-semibold text-ink">信息使用</h2>
              <p className="mt-4 leading-relaxed">
                收集的信息仅用于提供乐团服务、发送演出通知、处理报名申请及改善网站体验，不会出售给第三方。您可通过邮件中的退订链接取消演出资讯订阅。
              </p>
            </section>
            <section className="border-t border-border pt-8">
              <h2 className="font-serif text-xl font-semibold text-ink">信息保护</h2>
              <p className="mt-4 leading-relaxed">
                我们采取合理的技术和管理措施保护您的个人信息安全，防止未经授权的访问、披露或篡改。
              </p>
            </section>
            <section className="border-t border-border pt-8">
              <h2 className="font-serif text-xl font-semibold text-ink">联系我们</h2>
              <p className="mt-4 leading-relaxed">
                如对隐私政策有任何疑问，请通过{' '}
                <a
                  href="mailto:info@wzcityorchestra.com"
                  className="text-brass underline-offset-4 hover:underline"
                >
                  info@wzcityorchestra.com
                </a>{' '}
                与我们联系。
              </p>
            </section>
            <p className="text-sm text-muted">最后更新：2024年</p>
          </div>
        </div>
      </section>
    </div>
  )
}
