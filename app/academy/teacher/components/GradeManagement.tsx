'use client'

import { useMemo, useState } from 'react'
import { EmptyState } from '@/components/academy/states'

type GradeRow = {
  id: number
  studentId: number
  courseId: number
  type: string
  score: number | null
  uploaded: boolean
  approved: boolean
  approvedBy: number | null
  comment: string | null
  uploadedAt?: string | Date | null
}

type Props = {
  gradeData: GradeRow[] | { professional?: unknown[]; theory?: unknown[]; general?: unknown[] }
  examPeriods?: unknown
}

function statusOf(g: GradeRow) {
  if (g.approved) return { label: '已通过', className: 'bg-green-100 text-green-800' }
  if (g.uploaded && g.approvedBy) return { label: '已驳回', className: 'bg-red-100 text-red-800' }
  if (g.uploaded) return { label: '待审核', className: 'bg-yellow-100 text-yellow-800' }
  return { label: '草稿', className: 'bg-gray-100 text-gray-800' }
}

export default function GradeManagement({ gradeData }: Props) {
  const [studentId, setStudentId] = useState('')
  const [courseId, setCourseId] = useState('')
  const [score, setScore] = useState('')
  const [type, setType] = useState('final')
  const [loading, setLoading] = useState(false)

  const rows: GradeRow[] = useMemo(() => {
    if (Array.isArray(gradeData)) return gradeData
    return []
  }, [gradeData])

  const submit = async () => {
    if (!studentId || !courseId || score === '') {
      alert('请填写学生ID、课程ID与分数')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/teacher/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: Number(studentId),
          courseId: Number(courseId),
          score: Number(score),
          type,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.success) {
        alert(json.error?.message || '提交失败')
        return
      }
      alert('已提交，状态为「待审核」。若曾被驳回，请根据原因修改后再提交。')
      window.location.reload()
    } catch {
      alert('提交失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-border bg-paper p-4 text-sm text-muted">
        提交后进入教务待审核。驳回记录会显示原因，修改分数后再次提交即可回到待审核。
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <input
          className="rounded-sm border border-border px-3 py-2 text-sm"
          placeholder="学生内部 ID"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
        />
        <input
          className="rounded-sm border border-border px-3 py-2 text-sm"
          placeholder="课程 ID"
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
        />
        <input
          className="rounded-sm border border-border px-3 py-2 text-sm"
          placeholder="分数 0-100"
          value={score}
          onChange={(e) => setScore(e.target.value)}
        />
        <select
          className="rounded-sm border border-border px-3 py-2 text-sm"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="daily">日常</option>
          <option value="midterm">期中</option>
          <option value="final">期末</option>
        </select>
      </div>
      <button type="button" className="btn-academy" disabled={loading} onClick={submit}>
        {loading ? '提交中…' : '提交成绩（待审核）'}
      </button>

      {rows.length === 0 ? (
        <EmptyState
          title="暂无成绩记录"
          description="提交后将出现在此列表，并可查看审核状态。"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>记录ID</th>
                <th>学生ID</th>
                <th>课程ID</th>
                <th>类型</th>
                <th>分数</th>
                <th>状态</th>
                <th>备注</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((g) => {
                const st = statusOf(g)
                return (
                  <tr key={g.id}>
                    <td>{g.id}</td>
                    <td>{g.studentId}</td>
                    <td>{g.courseId}</td>
                    <td>{g.type}</td>
                    <td>{g.score ?? '—'}</td>
                    <td>
                      <span className={`rounded-full px-2 py-0.5 text-xs ${st.className}`}>
                        {st.label}
                      </span>
                    </td>
                    <td className="text-sm text-muted">
                      {st.label === '已驳回' && g.comment
                        ? `驳回原因：${g.comment}。请修改后重新提交。`
                        : g.comment || '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
