'use client'

import InquiryForm from '@/components/inquiry/InquiryForm'

const ACADEMY_SUBJECTS = [
  { value: 'enrollment', label: '报名咨询', category: 'ACADEMY_ADMISSION' as const },
  { value: 'course', label: '课程咨询', category: 'ACADEMY_ADMISSION' as const },
  { value: 'other', label: '其他', category: 'GENERAL' as const },
]

export default function AcademyContactForm() {
  return (
    <InquiryForm
      source="ACADEMY"
      defaultCategory="ACADEMY_ADMISSION"
      showSubjectSelect
      subjectOptions={ACADEMY_SUBJECTS}
      className="border border-border bg-surface p-6"
      submitLabel="发送"
      successMessage="感谢您的留言，招生老师会尽快与您联系。"
    />
  )
}
