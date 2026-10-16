import type { Inquiry } from '@prisma/client'
import { sendMail } from '@/lib/email/send'

const SOURCE_LABELS: Record<string, string> = {
  WEBSITE: '官网',
  ACADEMY: '学院',
  CONCERT: '音乐会',
  VENUE: '场地',
  PARTNER: '合作伙伴',
}

const CATEGORY_LABELS: Record<string, string> = {
  GENERAL: '一般咨询',
  ACADEMY_ADMISSION: '学院招生',
  CONCERT: '音乐会',
  VENUE_RENTAL: '场地租赁',
  MEDIA: '媒体合作',
  SPONSORSHIP: '赞助',
}

export async function sendInquiryNotification(inquiry: Inquiry) {
  const to = process.env.CONTACT_RECEIVER
  if (!to) {
    console.warn('[inquiry] CONTACT_RECEIVER 未配置，跳过邮件通知')
    return
  }

  const source = SOURCE_LABELS[inquiry.source] ?? inquiry.source
  const category = CATEGORY_LABELS[inquiry.category] ?? inquiry.category

  const html = `
    <h2>收到新的咨询</h2>
    <p><strong>来源：</strong>${source}</p>
    <p><strong>类别：</strong>${category}</p>
    <p><strong>姓名：</strong>${inquiry.name}</p>
    <p><strong>电话：</strong>${inquiry.phone || '-'}</p>
    <p><strong>邮箱：</strong>${inquiry.email || '-'}</p>
    <p><strong>主题：</strong>${inquiry.subject || '-'}</p>
    <p><strong>留言：</strong></p>
    <pre style="white-space:pre-wrap">${inquiry.message}</pre>
    <p><small>咨询 ID: ${inquiry.id}</small></p>
  `

  return sendMail({
    to,
    subject: `[新咨询] ${category} - ${inquiry.name}`,
    html,
    replyTo: inquiry.email || undefined,
  })
}
