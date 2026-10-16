"use client"

import Link from 'next/link'
import { useState, useEffect } from 'react'
import ImportModal from '@/components/ImportModal'
import { ErrorState } from '@/components/academy/states'
import TableBodyState from '@/components/academy/states/TableBodyState'
import CourseForm from './components/CourseForm'

interface Course {
  id: number
  name: string
  category: string
  subcategory?: string
  level: number
  enrolMode?: string
  teachFormat?: string
  instrument?: string | null
  status?: string
  teacher?: {
    name: string
  }
}

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const fetchCourses = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/admin/courses')
      if (!response.ok) {
        const json = await response.json().catch(() => ({}))
        setError(json.error?.message || '课程数据加载失败，请检查网络或权限后重试。')
        setCourses([])
        return
      }
      const json = await response.json()
      const data = json.success ? json.data : json
      setCourses(data?.items || [])
    } catch {
      setError('网络异常，无法加载课程数据。请稍后重试，或联系教务处。')
      setCourses([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCourses()
  }, [])

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Administration / Courses</p>
            <h1 className="section-title mt-2 font-serif">课程管理</h1>
            <p className="mt-2 text-sm text-muted">
              术科/必修由教务分配；五选一等课程可设为「学生自选」。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setShowForm(true)} className="btn-academy">
              新建课程
            </button>
            <button
              onClick={() => setImportModalOpen(true)}
              className="btn-outline flex items-center gap-2"
            >
              批量导入
            </button>
          </div>
        </div>
        <Link href="/academy/admin" className="inline-flex text-sm text-navy hover:text-ink">
          ← 返回教务管理
        </Link>

        {showForm && (
          <div className="portal-panel p-5">
            <h2 className="mb-4 font-semibold text-ink">新建课程</h2>
            <CourseForm
              onCancel={() => setShowForm(false)}
              onCreated={() => {
                setShowForm(false)
                fetchCourses()
              }}
            />
          </div>
        )}

        <div className="portal-panel p-4 sm:p-6">
          {error && !loading ? (
            <ErrorState message={error} onRetry={fetchCourses} />
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>课程名</th>
                    <th>类别</th>
                    <th>选课方式</th>
                    <th>乐器</th>
                    <th>阶段</th>
                    <th>教师</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <TableBodyState colSpan={7} state="loading" />
                  ) : courses.length === 0 ? (
                    <TableBodyState
                      colSpan={7}
                      state="empty"
                      emptyTitle="暂无课程"
                      emptyDescription="可点击「新建课程」按类型填写，或批量导入。"
                    />
                  ) : (
                    courses.map((c) => (
                      <tr key={c.id}>
                        <td>{c.name}</td>
                        <td>
                          {c.category}
                          {c.subcategory ? ` / ${c.subcategory}` : ''}
                        </td>
                        <td>{c.enrolMode === 'elective' ? '学生自选' : '教务分配'}</td>
                        <td>{c.instrument || '—'}</td>
                        <td>{c.level}</td>
                        <td>{c.teacher?.name || '—'}</td>
                        <td>{c.status || 'active'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <ImportModal
          open={importModalOpen}
          onClose={() => setImportModalOpen(false)}
          type="course"
        />
      </div>
    </div>
  )
}
