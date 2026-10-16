import Link from 'next/link'
import { Download, FileText } from 'lucide-react'
import { ACADEMY_CONTACT } from '@/lib/academy/contact'

export const ADMISSIONS_DOC_HREF = '/docs/2026-academy-admissions.docx'
export const ADMISSIONS_DOC_FILENAME = '温州城交乐队学院-2026学年招生简章.docx'

const HIGHLIGHTS = [
  {
    title: '机构性质',
    body: '非学历职业训练机构，法律主体为温州城交交响乐团有限公司；推荐与实践机会属机会性安排，不作录取、升学、就业或入团保证。',
  },
  {
    title: '招生对象',
    body: '2026 学年设中等 / 高等职业培养层级，原则上招收 15—25 周岁、有志于舞台发展的青年学习者。',
  },
  {
    title: '专业方向',
    body: '木管、铜管、键盘、弦乐、打击乐，以及声乐与现代音乐相关方向。',
  },
  {
    title: '培养与费用',
    body: '主修 + 乐团 + 合奏 + 职业 + 实践综合培养；中等层级学费 30000 元/年，高等层级 32000 元/年（生活费及其他以正式合同为准）。',
  },
  {
    title: '申请流程',
    body: '在线提交资料 → 演奏视频 → 初审 → 试奏/面试 → 录取结果 → 签署协议 → 入学分轨培养。报名截止约 2026 年 8 月底，开学 2026 年 9 月。',
  },
]

type AdmissionsProspectusProps = {
  /** apply 页完整摘要；首页/介绍页用 compact */
  compact?: boolean
  className?: string
}

export default function AdmissionsProspectus({ compact = false, className = '' }: AdmissionsProspectusProps) {
  if (compact) {
    return (
      <div className={`border border-border bg-surface p-5 sm:p-6 ${className}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-border bg-paper text-navy">
              <FileText className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h3 className="font-serif text-lg font-semibold text-ink">2026 学年招生简章</h3>
              <p className="mt-1 text-sm text-muted">了解培养层级、专业、费用与申请流程后再报名。</p>
              <p className="mt-2 text-xs text-muted">
                咨询 {ACADEMY_CONTACT.phoneDisplay} · 微信 {ACADEMY_CONTACT.wechatTeacher}{' '}
                {ACADEMY_CONTACT.wechatId}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:shrink-0">
            <a
              href={ADMISSIONS_DOC_HREF}
              download={ADMISSIONS_DOC_FILENAME}
              className="inline-flex items-center justify-center gap-2 rounded-sm border border-border bg-paper px-4 py-2.5 text-sm font-medium text-ink hover:bg-surface"
            >
              <Download className="h-4 w-4" aria-hidden />
              下载简章
            </a>
            <Link
              href="/academy/apply#admissions"
              className="inline-flex items-center justify-center rounded-sm bg-navy px-4 py-2.5 text-sm font-medium text-paper hover:bg-navy-soft"
            >
              查看摘要
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <section id="admissions" className={`scroll-mt-24 border border-border bg-surface ${className}`}>
      <div className="border-b border-border px-5 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="eyebrow">Prospectus</p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">2026 学年招生简章</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              以下为简章要点摘要。完整条款、费用细则与合同约定以正式文件为准。
            </p>
          </div>
          <a
            href={ADMISSIONS_DOC_HREF}
            download={ADMISSIONS_DOC_FILENAME}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-navy px-4 py-2.5 text-sm font-medium text-paper hover:bg-navy-soft"
          >
            <Download className="h-4 w-4" aria-hidden />
            下载完整简章
          </a>
        </div>
      </div>

      <div className="divide-y divide-border">
        {HIGHLIGHTS.map((item) => (
          <div key={item.title} className="px-5 py-5 sm:px-6">
            <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
          </div>
        ))}

        <div className="px-5 py-5 sm:px-6">
          <h3 className="text-sm font-semibold text-ink">校区与招生咨询</h3>
          <dl className="mt-3 space-y-2.5 text-sm text-muted">
            <div>
              <dt className="inline text-ink/80">地址：</dt>
              <dd className="inline">{ACADEMY_CONTACT.address}</dd>
            </div>
            <div>
              <dt className="inline text-ink/80">招生咨询电话：</dt>
              <dd className="inline">
                <a href={ACADEMY_CONTACT.phoneHref} className="text-navy hover:underline">
                  {ACADEMY_CONTACT.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="inline text-ink/80">招生微信：</dt>
              <dd className="inline">
                {ACADEMY_CONTACT.wechatTeacher} {ACADEMY_CONTACT.wechatId}
              </dd>
            </div>
            <div>
              <dt className="inline text-ink/80">学院公众号：</dt>
              <dd className="inline">{ACADEMY_CONTACT.wechatAccount}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="border-t border-border bg-paper px-5 py-4 text-xs leading-relaxed text-muted sm:px-6">
        学院不作入团、就业、升学或短期速成承诺。费用与退费细则以正式合同及附件为准。
      </div>
    </section>
  )
}
