"use client"
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Plus, X } from 'lucide-react'

interface StudentNotice {
  id: number
  title: string
  content: string
  isPinned: boolean
  expireAt: string
  createdBy: number
  createdAt: string
  updatedAt: string
}

const inputClass =
  'w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-navy'

export default function NotificationManagement() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [notices, setNotices] = useState<StudentNotice[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [editingNotice, setEditingNotice] = useState<StudentNotice | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    isPinned: false,
    expireAt: ''
  })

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

      fetchNotices()
    }
  }, [status, session, router, page])

  const fetchNotices = async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '10'
      })

      const response = await fetch(`/api/student-affairs/notices?${params}`)
      if (response.ok) {
        const json = await response.json()
        const data = json.success ? json.data : json
        setNotices(data.notices)
        setTotalPages(data.totalPages)
      }
    } catch (error) {
      console.error('Error fetching notices:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const url = editingNotice 
        ? `/api/student-affairs/notices/${editingNotice.id}`
        : '/api/student-affairs/notices'
      
      const method = editingNotice ? 'PATCH' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        setShowModal(false)
        setEditingNotice(null)
        setFormData({
          title: '',
          content: '',
          isPinned: false,
          expireAt: ''
        })
        fetchNotices()
        alert(editingNotice ? '公告更新成功' : '公告发布成功')
      } else {
        const json = await response.json()
        alert(json.error?.message || json.error || '操作失败')
      }
    } catch (error) {
      console.error('Error saving notice:', error)
      alert('操作失败')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个公告吗？')) return

    try {
      const response = await fetch(`/api/student-affairs/notices/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchNotices()
        alert('公告删除成功')
      } else {
        const json = await response.json()
        alert(json.error?.message || json.error || '删除失败')
      }
    } catch (error) {
      console.error('Error deleting notice:', error)
      alert('删除失败')
    }
  }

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
      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Student Affairs</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">学务公告</h1>
          <p className="mt-2 text-sm text-muted">发布学务通知与重要公告</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingNotice(null)
            setFormData({
              title: '',
              content: '',
              isPinned: false,
              expireAt: ''
            })
            setShowModal(true)
          }}
          className="btn-academy inline-flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          发布公告
        </button>
      </div>

      <div className="portal-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>标题</th>
                <th>内容</th>
                <th>状态</th>
                <th>过期时间</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {notices.map((notice) => {
                const expired = notice.expireAt && new Date(notice.expireAt) < new Date()
                return (
                  <tr key={notice.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-ink">{notice.title}</span>
                        {notice.isPinned && (
                          <span className="rounded-sm border border-brass/40 px-2 py-0.5 text-xs text-brass">
                            置顶
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="max-w-xs truncate text-muted">{notice.content}</div>
                    </td>
                    <td>
                      <span className="rounded-sm border border-border px-2 py-0.5 text-xs text-muted">
                        {expired ? '已过期' : '有效'}
                      </span>
                    </td>
                    <td>{notice.expireAt ? new Date(notice.expireAt).toLocaleDateString() : '永不过期'}</td>
                    <td>{new Date(notice.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNotice(notice)
                            setFormData({
                              title: notice.title,
                              content: notice.content,
                              isPinned: notice.isPinned,
                              expireAt: notice.expireAt ? new Date(notice.expireAt).toISOString().split('T')[0] : ''
                            })
                            setShowModal(true)
                          }}
                          className="text-sm text-navy hover:underline"
                        >
                          编辑
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(notice.id)}
                          className="text-sm text-muted hover:text-ink hover:underline"
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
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

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-border bg-surface mx-4 rounded-md">
            <div className="p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-ink">
                  {editingNotice ? '编辑公告' : '发布公告'}
                </h2>
                <button type="button" onClick={() => setShowModal(false)} className="text-muted hover:text-ink">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">标题 *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">内容 *</label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({...formData, content: e.target.value})}
                    required
                    rows={6}
                    className={inputClass}
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isPinned"
                    checked={formData.isPinned}
                    onChange={(e) => setFormData({...formData, isPinned: e.target.checked})}
                    className="h-4 w-4 accent-navy"
                  />
                  <label htmlFor="isPinned" className="ml-2 text-sm text-ink">
                    置顶公告
                  </label>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">过期时间</label>
                  <input
                    type="date"
                    value={formData.expireAt}
                    onChange={(e) => setFormData({...formData, expireAt: e.target.value})}
                    className={inputClass}
                  />
                  <p className="mt-1 text-xs text-muted">留空表示永不过期</p>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-outline">
                    取消
                  </button>
                  <button type="submit" className="btn-academy">
                    {editingNotice ? '更新' : '发布'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
