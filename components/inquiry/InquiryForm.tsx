'use client'

import { useState } from 'react'
import TurnstileWidget from '@/components/inquiry/TurnstileWidget'

type InquirySource = 'WEBSITE' | 'ACADEMY' | 'CONCERT' | 'VENUE' | 'PARTNER'
type InquiryCategory =
  | 'GENERAL'
  | 'ACADEMY_ADMISSION'
  | 'CONCERT'
  | 'VENUE_RENTAL'
  | 'MEDIA'
  | 'SPONSORSHIP'

type SubjectOption = {
  value: string
  label: string
  category: InquiryCategory
}

type InquiryFormProps = {
  source: InquirySource
  defaultCategory?: InquiryCategory
  showSubjectSelect?: boolean
  subjectOptions?: SubjectOption[]
  submitLabel?: string
  successMessage?: string
  className?: string
}

const DEFAULT_SUBJECT_OPTIONS: SubjectOption[] = [
  { value: 'enrollment', label: '报名咨询', category: 'ACADEMY_ADMISSION' },
  { value: 'course', label: '课程咨询', category: 'ACADEMY_ADMISSION' },
  { value: 'performance', label: '演出咨询', category: 'CONCERT' },
  { value: 'other', label: '其他', category: 'GENERAL' },
]

export default function InquiryForm({
  source,
  defaultCategory = 'GENERAL',
  showSubjectSelect = false,
  subjectOptions = DEFAULT_SUBJECT_OPTIONS,
  submitLabel = '发送',
  successMessage = '感谢您的留言，我们会尽快与您联系。',
  className = '',
}: InquiryFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [subjectKey, setSubjectKey] = useState('')
  const [message, setMessage] = useState('')
  const [turnstileToken, setTurnstileToken] = useState<string>()
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedSubject = subjectOptions.find((opt) => opt.value === subjectKey)
  const category = selectedSubject?.category ?? defaultCategory
  const subjectLabel = selectedSubject?.label

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !turnstileToken) {
      setError('请完成人机验证')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source,
          category,
          name,
          email: email || null,
          phone: phone || null,
          subject: subjectLabel || null,
          message,
          turnstileToken,
        }),
      })

      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.success) {
        setError(json.error?.message || '提交失败，请重试')
        return
      }

      setSubmitted(true)
    } catch {
      setError('提交失败，请重试')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className={`border border-border bg-surface p-6 text-ink ${className}`}>
        <p className="text-sm leading-relaxed">{successMessage}</p>
      </div>
    )
  }

  return (
    <form className={`space-y-4 ${className}`} onSubmit={handleSubmit}>
      <div>
        <label className="block text-sm text-muted">姓名 *</label>
        <input
          className="mt-1 w-full rounded-sm border border-border bg-paper px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink/20"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm text-muted">邮箱</label>
        <input
          type="email"
          className="mt-1 w-full rounded-sm border border-border bg-paper px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink/20"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm text-muted">电话</label>
        <input
          type="tel"
          className="mt-1 w-full rounded-sm border border-border bg-paper px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink/20"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      {showSubjectSelect && (
        <div>
          <label className="block text-sm text-muted">主题 *</label>
          <select
            className="mt-1 w-full rounded-sm border border-border bg-paper px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink/20"
            required
            value={subjectKey}
            onChange={(e) => setSubjectKey(e.target.value)}
          >
            <option value="">请选择咨询主题</option>
            {subjectOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-sm text-muted">留言 *</label>
        <textarea
          className="mt-1 w-full rounded-sm border border-border bg-paper px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink/20"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      <TurnstileWidget
        onToken={setTurnstileToken}
        onExpire={() => setTurnstileToken(undefined)}
      />

      {error && <p className="text-sm text-red-700">{error}</p>}

      <button className="btn-primary w-full" type="submit" disabled={submitting}>
        {submitting ? '提交中...' : submitLabel}
      </button>
    </form>
  )
}
