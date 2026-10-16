'use client'

import { useState } from 'react'
import { COURSE_TYPES, fieldsForType, type CourseTypeKey } from '@/lib/academy/course-types'

type Props = {
  onCreated: () => void
  onCancel: () => void
}

export default function CourseForm({ onCreated, onCancel }: Props) {
  const [step, setStep] = useState<'type' | 'fields'>('type')
  const [typeKey, setTypeKey] = useState<CourseTypeKey | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    instrument: '',
    level: 1,
    maxStudents: '',
    durationMinutes: '50',
    weeklyFrequency: '1',
    roomHint: '',
    subcategory: '',
  })

  const typeMeta = COURSE_TYPES.find((t) => t.key === typeKey)
  const visible = typeKey ? fieldsForType(typeKey) : null

  const submit = async () => {
    if (!typeMeta) return
    setSaving(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          category: typeMeta.category,
          subcategory:
            typeKey === 'practice'
              ? '五选一'
              : typeKey === 'major'
                ? '主修'
                : form.subcategory || null,
          level: Number(form.level) || 1,
          required: typeMeta.enrolMode === 'assigned',
          enrolMode: typeMeta.enrolMode,
          teachFormat: typeMeta.teachFormat,
          instrument: visible?.showInstrument ? form.instrument || null : null,
          durationMinutes: form.durationMinutes ? Number(form.durationMinutes) : null,
          weeklyFrequency: form.weeklyFrequency ? Number(form.weeklyFrequency) : null,
          roomHint: visible?.showRoom ? form.roomHint || null : null,
          maxStudents:
            visible?.showCapacity && form.maxStudents
              ? Number(form.maxStudents)
              : typeMeta.enrolMode === 'elective'
                ? 20
                : null,
          status: 'active',
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.success) {
        setError(json.error?.message || '保存失败')
        return
      }
      onCreated()
    } catch {
      setError('网络异常，请重试')
    } finally {
      setSaving(false)
    }
  }

  if (step === 'type') {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted">先选择课程类型，再填写相关字段（不适用项不会出现）。</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {COURSE_TYPES.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTypeKey(t.key)
                setStep('fields')
                setForm((f) => ({
                  ...f,
                  durationMinutes: t.key === 'major' ? '45' : '50',
                  subcategory: t.key === 'practice' ? '五选一' : '',
                }))
              }}
              className="rounded-md border border-border bg-surface p-4 text-left hover:border-navy/40"
            >
              <div className="font-medium text-ink">{t.label}</div>
              <div className="mt-1 text-xs text-muted">{t.hint}</div>
            </button>
          ))}
        </div>
        <button type="button" className="btn-outline" onClick={onCancel}>
          取消
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ink">{typeMeta?.label}</p>
          <p className="text-xs text-muted">{typeMeta?.hint}</p>
        </div>
        <button type="button" className="text-sm text-navy hover:underline" onClick={() => setStep('type')}>
          重选类型
        </button>
      </div>

      <label className="block text-sm">
        <span className="text-muted">课程名称 *</span>
        <input
          className="mt-1 w-full rounded-sm border border-border bg-paper px-3 py-2 text-sm"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder={typeKey === 'major' ? '如：术科·小提琴' : '课程名称'}
        />
      </label>

      {visible?.showInstrument && (
        <label className="block text-sm">
          <span className="text-muted">乐器</span>
          <input
            className="mt-1 w-full rounded-sm border border-border bg-paper px-3 py-2 text-sm"
            value={form.instrument}
            onChange={(e) => setForm({ ...form, instrument: e.target.value })}
          />
        </label>
      )}

      {visible?.showLevel && (
        <label className="block text-sm">
          <span className="text-muted">阶段（I/II/III）</span>
          <select
            className="mt-1 w-full rounded-sm border border-border bg-paper px-3 py-2 text-sm"
            value={form.level}
            onChange={(e) => setForm({ ...form, level: Number(e.target.value) })}
          >
            <option value={1}>I</option>
            <option value={2}>II</option>
            <option value={3}>III</option>
          </select>
        </label>
      )}

      {visible?.showDuration && (
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm">
            <span className="text-muted">单次时长（分钟）</span>
            <input
              type="number"
              className="mt-1 w-full rounded-sm border border-border bg-paper px-3 py-2 text-sm"
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
            />
          </label>
          <label className="block text-sm">
            <span className="text-muted">每周频次</span>
            <input
              type="number"
              className="mt-1 w-full rounded-sm border border-border bg-paper px-3 py-2 text-sm"
              value={form.weeklyFrequency}
              onChange={(e) => setForm({ ...form, weeklyFrequency: e.target.value })}
            />
          </label>
        </div>
      )}

      {visible?.showRoom && (
        <label className="block text-sm">
          <span className="text-muted">教室/场地</span>
          <input
            className="mt-1 w-full rounded-sm border border-border bg-paper px-3 py-2 text-sm"
            value={form.roomHint}
            onChange={(e) => setForm({ ...form, roomHint: e.target.value })}
            placeholder="如：排练厅"
          />
        </label>
      )}

      {visible?.showCapacity && (
        <label className="block text-sm">
          <span className="text-muted">容量上限</span>
          <input
            type="number"
            className="mt-1 w-full rounded-sm border border-border bg-paper px-3 py-2 text-sm"
            value={form.maxStudents}
            onChange={(e) => setForm({ ...form, maxStudents: e.target.value })}
          />
        </label>
      )}

      {visible?.showElectiveNote && (
        <p className="rounded-md border border-border bg-paper px-3 py-2 text-xs text-muted">
          选课模式：学生自选（五选一）。术科/必修仍由教务分配，不会出现在学生自选列表。
        </p>
      )}

      {error && <p className="text-sm text-red-700">{error}</p>}

      <div className="flex gap-3">
        <button type="button" className="btn-academy" disabled={saving || !form.name.trim()} onClick={submit}>
          {saving ? '保存中…' : '创建课程'}
        </button>
        <button type="button" className="btn-outline" onClick={onCancel}>
          取消
        </button>
      </div>
    </div>
  )
}
