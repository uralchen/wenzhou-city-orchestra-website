'use client'

import { useState } from 'react'
import Link from 'next/link'
import TurnstileWidget from '@/components/inquiry/TurnstileWidget'
import AdmissionsProspectus from '@/components/academy/AdmissionsProspectus'

const INSTRUMENT_LABELS: Record<string, string> = {
  violin: '小提琴',
  viola: '中提琴',
  cello: '大提琴',
  bass: '低音提琴',
  flute: '长笛',
  oboe: '双簧管',
  clarinet: '单簧管',
  bassoon: '巴松管',
  trumpet: '小号',
  horn: '圆号',
  trombone: '长号',
  tuba: '大号',
  piano: '钢琴',
  percussion: '打击乐',
  voice: '声乐',
  other: '其他',
}

const LEVEL_LABELS: Record<string, string> = {
  beginner: '初学者',
  intermediate: '中级',
  advanced: '高级',
  professional: '专业级',
}

const fieldClass =
  'w-full rounded-sm border border-border bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15'

const labelClass = 'mb-1.5 block text-sm font-medium text-ink'

export default function AcademyApplyForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    gender: '',
    instrument: '',
    experience: '',
    level: '',
    message: '',
  })
  const [turnstileToken, setTurnstileToken] = useState<string>()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const buildMessage = () => {
    const gender =
      formData.gender === 'male' ? '男' : formData.gender === 'female' ? '女' : formData.gender
    const lines = [
      `年龄：${formData.age}`,
      `性别：${gender}`,
      `主修乐器：${INSTRUMENT_LABELS[formData.instrument] || formData.instrument}`,
      `演奏水平：${LEVEL_LABELS[formData.level] || formData.level}`,
      formData.experience ? `音乐学习经历：${formData.experience}` : null,
      formData.message ? `备注：${formData.message}` : null,
    ].filter(Boolean)
    return lines.join('\n')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !turnstileToken) {
      setErrorMessage('请完成人机验证')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'ACADEMY',
          category: 'ACADEMY_ADMISSION',
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: INSTRUMENT_LABELS[formData.instrument] || '学院报名',
          message: buildMessage(),
          turnstileToken,
        }),
      })

      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.success) {
        setSubmitStatus('error')
        setErrorMessage(json.error?.message || '提交失败，请重试')
        return
      }

      setSubmitStatus('success')
    } catch {
      setSubmitStatus('error')
      setErrorMessage('提交失败，请重试')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitStatus === 'success') {
    return (
      <div className="page-shell">
        <section className="section-y">
          <div className="container-page max-w-lg text-center">
            <p className="eyebrow">Submitted</p>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-ink">报名已提交</h1>
            <p className="body-muted mt-4">感谢您的报名，我们会尽快与您联系。</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setSubmitStatus('idle')
                  setFormData({
                    name: '',
                    email: '',
                    phone: '',
                    age: '',
                    gender: '',
                    instrument: '',
                    experience: '',
                    level: '',
                    message: '',
                  })
                  setTurnstileToken(undefined)
                }}
                className="btn-academy"
              >
                继续报名
              </button>
              <Link href="/academy" className="btn-outline">
                返回学院首页
              </Link>
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-navy">
        <div className="container-page py-16 sm:py-20">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brass">Apply</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
            报名申请
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-paper/70 sm:text-lg">
            请先阅读 2026 学年招生简章，再提交报名资料。本页提交为报名咨询，正式录取与学籍安排以学院审核及协议为准。
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page max-w-3xl space-y-10">
          <AdmissionsProspectus />

          <form onSubmit={handleSubmit} className="space-y-12 border border-border bg-surface p-5 sm:p-8">
            <fieldset>
              <legend className="font-serif text-xl font-semibold text-ink">基本信息</legend>
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="name" className={labelClass}>
                    姓名 *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="email" className={labelClass}>
                    邮箱 *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="phone" className={labelClass}>
                    电话 *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="age" className={labelClass}>
                    年龄 *
                  </label>
                  <input
                    type="number"
                    id="age"
                    name="age"
                    required
                    min="5"
                    max="80"
                    value={formData.age}
                    onChange={handleInputChange}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="gender" className={labelClass}>
                    性别 *
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    required
                    value={formData.gender}
                    onChange={handleInputChange}
                    className={fieldClass}
                  >
                    <option value="">请选择性别</option>
                    <option value="male">男</option>
                    <option value="female">女</option>
                  </select>
                </div>
              </div>
            </fieldset>

            <fieldset className="border-t border-border pt-10">
              <legend className="font-serif text-xl font-semibold text-ink">音乐背景</legend>
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="instrument" className={labelClass}>
                    主修乐器 *
                  </label>
                  <select
                    id="instrument"
                    name="instrument"
                    required
                    value={formData.instrument}
                    onChange={handleInputChange}
                    className={fieldClass}
                  >
                    <option value="">请选择主修乐器</option>
                    {Object.entries(INSTRUMENT_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="level" className={labelClass}>
                    演奏水平 *
                  </label>
                  <select
                    id="level"
                    name="level"
                    required
                    value={formData.level}
                    onChange={handleInputChange}
                    className={fieldClass}
                  >
                    <option value="">请选择演奏水平</option>
                    {Object.entries(LEVEL_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="experience" className={labelClass}>
                    音乐学习经历
                  </label>
                  <textarea
                    id="experience"
                    name="experience"
                    rows={4}
                    value={formData.experience}
                    onChange={handleInputChange}
                    className={fieldClass}
                  />
                </div>
              </div>
            </fieldset>

            <fieldset className="border-t border-border pt-10">
              <legend className="font-serif text-xl font-semibold text-ink">其他信息</legend>
              <div className="mt-6">
                <label htmlFor="message" className={labelClass}>
                  备注
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleInputChange}
                  className={fieldClass}
                  placeholder="请填写您想了解的其他信息或特殊要求"
                />
              </div>
            </fieldset>

            <div className="border-t border-border pt-8">
              <TurnstileWidget
                onToken={setTurnstileToken}
                onExpire={() => setTurnstileToken(undefined)}
              />

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button type="submit" disabled={isSubmitting} className="btn-academy disabled:opacity-50">
                  {isSubmitting ? '提交中...' : '提交报名申请'}
                </button>
                <Link href="/academy" className="btn-outline">
                  返回学院
                </Link>
              </div>
              {(submitStatus === 'error' || errorMessage) && (
                <p className="mt-4 text-sm text-red-700">{errorMessage || '提交失败，请重试'}</p>
              )}
            </div>
          </form>
        </div>
      </section>
    </div>
  )
}
