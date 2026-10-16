"use client"
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'

interface LeaveRequest {
  id: number
  studentId: number
  studentName: string
  reason: string
  startDate: string
  endDate: string
  days: number
  status: string
  attachment: string
  reviewerId: number
  reviewedAt: string
  reviewNote: string
  createdAt: string
  student: {
    name: string
    studentId: string
    className: string
    major: string
  }
}

const inputClass =
  'w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-navy'

export default function LeaveManagement() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [leaves, setLeaves] = useState<LeaveRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null)
  const [reviewNote, setReviewNote] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/academy/login')
      return
    }

    if (status === 'authenticated') {
      const role = session?.user?.role
      const permissions = session?.user?.permissions || []
      
      if (!['dean', 'devops', 'academic_office', 'academic_assistant', 'admin'].includes(role) && 
          !permissions.includes('student_affairs:manage')) {
        router.push('/academy/portal')
        return
      }

      fetchLeaves()
    }
  }, [status, session, router, page, statusFilter])

  const fetchLeaves = async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '10',
        ...(statusFilter && { status: statusFilter })
      })

      const response = await fetch(`/api/student-affairs/leaves?${params}`)
      if (response.ok) {
        const json = await response.json()
        const data = json.success ? json.data : json
        setLeaves(data.leaves)
        setTotalPages(data.totalPages)
      }
    } catch (error) {
      console.error('Error fetching leaves:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReview = async (leaveId: number, reviewStatus: string) => {
    try {
      const response = await fetch(`/api/student-affairs/leaves/${leaveId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: reviewStatus, reviewNote })
      })

      if (response.ok) {
        setShowModal(false)
        setSelectedLeave(null)
        setReviewNote('')
        fetchLeaves()
        alert(`请假${reviewStatus === 'approved' ? '批准' : '拒绝'}成功`)
      } else {
        const json = await response.json()
        alert(json.error?.message || json.error || '操作失败')
      }
    } catch (error) {
      console.error('Error reviewing leave:', error)
      alert('操作失败')
    }
  }

  const statusLabel = (s: string) =>
    s === 'pending' ? '待审批' : s === 'approved' ? '已批准' : '已拒绝'

  if (status === 'loading' || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-border border-t-navy" />
          <p className="mt-4 text-sm text-muted">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-border pb-6">
        <p className="eyebrow">Student Affairs</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">请假管理</h1>
        <p className="mt-2 text-sm text-muted">请假申请审批与记录管理</p>
      </div>

      <div className="portal-panel mb-6 p-5">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">状态筛选</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={inputClass}
            >
              <option value="">全部状态</option>
              <option value="pending">待审批</option>
              <option value="approved">已批准</option>
              <option value="rejected">已拒绝</option>
            </select>
          </div>
          <button type="button" onClick={fetchLeaves} className="btn-academy">
            刷新
          </button>
        </div>
      </div>

      <div className="portal-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>学生信息</th>
                <th>请假原因</th>
                <th>请假时间</th>
                <th>天数</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((leave) => (
                <tr key={leave.id}>
                  <td>
                    <div className="font-medium text-ink">{leave.student.name}</div>
                    <div className="text-xs text-muted">{leave.student.studentId} - {leave.student.className}</div>
                  </td>
                  <td>
                    <div className="max-w-xs truncate text-muted">{leave.reason}</div>
                  </td>
                  <td>
                    {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                  </td>
                  <td>{leave.days}天</td>
                  <td>
                    <span className="rounded-sm border border-border px-2 py-0.5 text-xs text-muted">
                      {statusLabel(leave.status)}
                    </span>
                  </td>
                  <td>
                    {leave.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLeave(leave)
                          setShowModal(true)
                        }}
                        className="text-sm text-navy hover:underline"
                      >
                        审批
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border bg-paper px-4 py-3">
            <div className="text-sm text-muted">
              第 {page} 页，共 {totalPages} 页
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="btn-outline px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                上一页
              </button>
              <button
                type="button"
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="btn-outline px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>

      {showModal && selectedLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40">
          <div className="w-full max-w-md border border-border bg-surface mx-4 rounded-md">
            <div className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-ink">审批请假申请</h2>
                <button type="button" onClick={() => setShowModal(false)} className="text-muted hover:text-ink">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mb-4 space-y-1 text-sm text-ink">
                <p><span className="text-muted">学生：</span>{selectedLeave.student.name}</p>
                <p><span className="text-muted">学号：</span>{selectedLeave.student.studentId}</p>
                <p><span className="text-muted">请假原因：</span>{selectedLeave.reason}</p>
                <p>
                  <span className="text-muted">请假时间：</span>
                  {new Date(selectedLeave.startDate).toLocaleDateString()} - {new Date(selectedLeave.endDate).toLocaleDateString()}
                </p>
                <p><span className="text-muted">请假天数：</span>{selectedLeave.days}天</p>
              </div>

              <div className="mb-4">
                <label className="mb-1.5 block text-sm font-medium text-ink">审批备注</label>
                <textarea
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  rows={3}
                  className={inputClass}
                  placeholder="请输入审批备注..."
                />
              </div>

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline">
                  取消
                </button>
                <button
                  type="button"
                  onClick={() => handleReview(selectedLeave.id, 'rejected')}
                  className="btn-outline"
                >
                  拒绝
                </button>
                <button
                  type="button"
                  onClick={() => handleReview(selectedLeave.id, 'approved')}
                  className="btn-academy"
                >
                  批准
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
