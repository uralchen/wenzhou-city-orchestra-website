import { Metadata } from 'next'

export const metadata: Metadata = {
  title: '服务条款 - 温州城交交响乐团',
  description: '温州城交交响乐团网站服务条款',
}

export default function TermsPage() {
  return (
    <div className="page-shell">
      <section className="border-b border-border bg-ink">
        <div className="container-page py-16 sm:py-20">
          <p className="eyebrow text-brass">Legal</p>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
            服务条款
          </h1>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page max-w-3xl">
          <div className="space-y-10 text-ink/80">
            <p className="leading-relaxed">
              欢迎使用温州城交交响乐团官方网站。访问和使用本网站即表示您同意以下服务条款。
            </p>
            <section className="border-t border-border pt-8">
              <h2 className="font-serif text-xl font-semibold text-ink">网站使用</h2>
              <p className="mt-4 leading-relaxed">
                本网站提供乐团介绍、演出信息、乐队学院报名等服务。用户应合法、正当使用网站内容，不得从事任何损害网站或他人权益的行为。
              </p>
            </section>
            <section className="border-t border-border pt-8">
              <h2 className="font-serif text-xl font-semibold text-ink">知识产权</h2>
              <p className="mt-4 leading-relaxed">
                网站上的文字、图片、音视频等内容均受著作权法保护，未经授权不得复制、转载或用于商业用途。
              </p>
            </section>
            <section className="border-t border-border pt-8">
              <h2 className="font-serif text-xl font-semibold text-ink">免责声明</h2>
              <p className="mt-4 leading-relaxed">
                我们尽力确保网站信息准确及时，但不对因信息变更或技术故障造成的损失承担责任。演出时间、地点等信息以官方最终公告为准。
              </p>
            </section>
            <section className="border-t border-border pt-8">
              <h2 className="font-serif text-xl font-semibold text-ink">条款变更</h2>
              <p className="mt-4 leading-relaxed">
                我们保留随时修改本服务条款的权利，修改后的条款自发布之日起生效。
              </p>
            </section>
            <p className="text-sm text-muted">最后更新：2024年</p>
          </div>
        </div>
      </section>
    </div>
  )
}
