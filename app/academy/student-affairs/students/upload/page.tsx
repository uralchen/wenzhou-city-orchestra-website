'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Upload, Download, FileText, BookOpen, AlertCircle } from 'lucide-react'
import { toast } from 'react-hot-toast'
import StudentUploadPreview from './components/StudentUploadPreview'

type PreviewRow = {
  studentId: string
  name: string
  gender: string
  major: string
  className: string
  admissionYear: string
  contactPhone?: string
  address?: string
  status: string
  notes: string
  duplicate?: boolean
  existingName?: string | null
  missingFields?: string[]
}

type PreviewResult = {
  filename: string
  matchedColumns: string[]
  missingOptional: string[]
  parseErrors: string[]
  rows: PreviewRow[]
  summary: { total: number; duplicates: number; missingRequiredRows: number }
  payload: Record<string, string>[]
}

type ConfirmReport = {
  success: number
  created: number
  updated: number
  skipped: number
  failed: number
  failures: { studentId?: string; reason: string }[]
  suggestions: {
    studentId: string
    studentName: string
    suggestions: { courseId: number; courseName: string; reason: string; priority: string }[]
  }[]
}

type TabKey = 'upload' | 'preview' | 'result'

const COLUMN_LABELS: Record<string, string> = {
  studentId: '学号',
  name: '姓名',
  gender: '性别',
  major: '专业',
  className: '班级',
  admissionYear: '入学年份',
  contactPhone: '电话',
  address: '地址',
}

export default function StudentUploadPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [uploading, setUploading] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [preview, setPreview] = useState<PreviewResult | null>(null)
  const [report, setReport] = useState<ConfirmReport | null>(null)
  const [activeTab, setActiveTab] = useState<TabKey>('upload')

  useEffect(() => {
    if (session?.user) {
      const role = session.user.role
      const permissions = session.user.permissions || []
      if (
        !['admin', 'student_affairs', 'dean', 'devops'].includes(role) &&
        !permissions.includes('student_affairs:manage')
      ) {
        router.push('/academy/login')
      }
    }
  }, [session, router])

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    setReport(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('mode', 'preview')
      const response = await fetch('/api/student-affairs/students/upload', {
        method: 'POST',
        body: formData,
      })
      const json = await response.json().catch(() => ({}))
      if (!response.ok || !json.success) {
        toast.error(json.error?.message || '预览失败')
        return
      }
      setPreview(json.data as PreviewResult)
      setActiveTab('preview')
      toast.success('已生成预览，请确认后再导入')
    } catch {
      toast.error('预览失败，请重试')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleConfirmImport = async () => {
    if (!preview?.payload?.length) return
    const dupCount = preview.summary.duplicates
    const msg =
      dupCount > 0
        ? `将导入 ${preview.payload.length} 条，其中 ${dupCount} 条学号已存在（将更新）。确认继续？`
        : `将正式写入 ${preview.payload.length} 条学生档案。确认导入？`
    if (!confirm(msg)) return

    setConfirming(true)
    try {
      const response = await fetch('/api/student-affairs/students/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'confirm', students: preview.payload }),
      })
      const json = await response.json().catch(() => ({}))
      if (!response.ok || !json.success) {
        toast.error(json.error?.message || '导入失败')
        return
      }
      setReport(json.data.report as ConfirmReport)
      setActiveTab('result')
      toast.success(
        `导入完成：新建 ${json.data.report.created}，更新 ${json.data.report.updated}，失败 ${json.data.report.failed}`
      )
    } catch {
      toast.error('导入失败，请重试')
    } finally {
      setConfirming(false)
    }
  }

  const handleDownloadTemplate = () => {
    const templateData = [
      ['学号', '姓名', '性别', '专业', '班级', '入学年份', '联系电话', '地址'],
      ['2025001', '张三', '男', '小提琴', '音乐1班', '2025', '13800138000', '温州市'],
    ]
    const csvContent = templateData.map((row) => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = '学生信息导入模板.csv'
    link.click()
    URL.revokeObjectURL(link.href)
    toast.success('模板下载成功')
  }

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'upload', label: '1. 上传文件' },
    { key: 'preview', label: '2. 预览确认' },
    { key: 'result', label: '3. 导入结果' },
  ]

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-border pb-6">
        <p className="eyebrow">Student Affairs</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">学生信息批量导入</h1>
        <p className="mt-2 text-sm text-muted">
          先预览列匹配、缺失字段与重复学号，确认后再写入数据库。
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2 border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm transition-colors ${
              activeTab === tab.key
                ? 'border-b-2 border-navy font-medium text-navy'
                : 'text-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'upload' && (
        <div className="portal-panel p-5 space-y-6">
          <div className="rounded-md border border-dashed border-border bg-paper p-8 text-center">
            <Upload className="mx-auto h-8 w-8 text-navy" />
            <h3 className="mt-3 font-medium text-ink">选择 Excel / Word 文件</h3>
            <p className="mt-1 text-sm text-muted">上传后仅生成预览，不会立即写入</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.docx"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="btn-academy mt-4"
            >
              {uploading ? '解析中…' : '选择文件并预览'}
            </button>
          </div>
          <div className="flex flex-col gap-3 border border-border bg-paper p-4 rounded-md sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-navy" />
              <div>
                <p className="font-medium text-ink">下载导入模板</p>
                <p className="text-sm text-muted">含学号、姓名等标准列</p>
              </div>
            </div>
            <button type="button" onClick={handleDownloadTemplate} className="btn-outline">
              <Download className="mr-2 inline h-4 w-4" />
              下载模板
            </button>
          </div>
        </div>
      )}

      {activeTab === 'preview' && (
        !preview ? (
          <div className="portal-panel p-8 text-center text-sm text-muted">
            请先上传文件生成预览。
          </div>
        ) : (
          <div className="space-y-4">
            <div className="portal-panel p-5 space-y-3">
              <h2 className="font-semibold text-ink">列匹配结果 · {preview.filename}</h2>
              <div className="flex flex-wrap gap-2 text-xs">
                {preview.matchedColumns.map((c) => (
                  <span key={c} className="rounded-sm border border-navy/30 bg-paper px-2 py-1 text-navy">
                    已匹配：{COLUMN_LABELS[c] || c}
                  </span>
                ))}
                {preview.missingOptional.map((c) => (
                  <span key={c} className="rounded-sm border border-border bg-surface px-2 py-1 text-muted">
                    未匹配：{COLUMN_LABELS[c] || c}
                  </span>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-3 text-sm">
                <div className="border border-border bg-paper p-3 rounded-md">
                  可导入 <strong>{preview.summary.total}</strong> 条
                </div>
                <div className="border border-border bg-paper p-3 rounded-md">
                  疑似重复学号 <strong>{preview.summary.duplicates}</strong> 条
                </div>
                <div className="border border-border bg-paper p-3 rounded-md">
                  解析错误行 <strong>{preview.summary.missingRequiredRows}</strong> 条
                </div>
              </div>
              {preview.parseErrors.length > 0 && (
                <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                  <div className="mb-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="h-4 w-4" /> 解析问题
                  </div>
                  <ul className="list-disc pl-5">
                    {preview.parseErrors.slice(0, 8).map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                </div>
              )}
              <button
                type="button"
                className="btn-academy"
                disabled={confirming || preview.payload.length === 0}
                onClick={handleConfirmImport}
              >
                {confirming ? '导入中…' : `确认导入 ${preview.payload.length} 条`}
              </button>
            </div>
            <StudentUploadPreview data={preview.rows} />
          </div>
        )
      )}

      {activeTab === 'result' && (
        !report ? (
          <div className="portal-panel p-8 text-center text-sm text-muted">尚无导入结果。</div>
        ) : (
          <div className="space-y-4">
            <div className="portal-panel p-5">
              <h2 className="font-semibold text-ink">导入结果</h2>
              <p className="mt-2 text-sm text-muted">
                成功 {report.success}（新建 {report.created} / 更新 {report.updated}），
                跳过 {report.skipped}，失败 {report.failed}
              </p>
              {report.failures?.length > 0 && (
                <ul className="mt-3 list-disc pl-5 text-sm text-red-700">
                  {report.failures.slice(0, 10).map((f, i) => (
                    <li key={`${f.studentId}-${i}`}>
                      {f.studentId || '未知'}：{f.reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {report.suggestions?.length > 0 && (
              <div className="portal-panel p-5">
                <div className="mb-3 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-navy" />
                  <h2 className="font-semibold text-ink">课程关联建议</h2>
                </div>
                <div className="space-y-3">
                  {report.suggestions.slice(0, 20).map((s) => (
                    <div key={s.studentId} className="border border-border rounded-md p-3 text-sm">
                      <div className="font-medium text-ink">
                        {s.studentName}（{s.studentId}）
                      </div>
                      <ul className="mt-1 text-muted">
                        {s.suggestions.map((g) => (
                          <li key={g.courseId}>
                            {g.courseName} · {g.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      )}
    </div>
  )
}
