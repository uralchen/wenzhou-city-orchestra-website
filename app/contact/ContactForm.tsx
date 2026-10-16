'use client'

import InquiryForm from '@/components/inquiry/InquiryForm'

const ORCHESTRA_SUBJECTS = [
  { value: 'tickets', label: '购票咨询', category: 'CONCERT' as const },
  { value: 'performance', label: '演出咨询', category: 'CONCERT' as const },
  { value: 'sponsorship', label: '合作赞助', category: 'SPONSORSHIP' as const },
  { value: 'media', label: '媒体联络', category: 'MEDIA' as const },
  { value: 'other', label: '其他', category: 'GENERAL' as const },
]

export default function ContactForm() {
  return (
    <InquiryForm
      source="CONCERT"
      defaultCategory="CONCERT"
      showSubjectSelect
      subjectOptions={ORCHESTRA_SUBJECTS}
      className="border border-border bg-surface p-6"
      submitLabel="发送"
      successMessage="感谢您的留言，我们会尽快与您联系。"
    />
  )
}
