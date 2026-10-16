"use client"
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Plus, X } from 'lucide-react'

interface RewardRecord {
  id: number
  studentId: number
  studentName: string
  type: string
  title: string
  description: string
  file: string
  date: string
  student: {
    name: string
    studentId: string
    className: string
  }
}

const inputClass =
  'w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-navy'

export default function RewardManagement() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [rewards, setRewards] = useState<RewardRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [editingReward, setEditingReward] = useState<RewardRecord | null>(null)
  const [formData, setFormData] = useState({
    studentId: '',
    type: 'reward',
    title: '',
    description: '',
    file: '',
    date: ''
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

      fetchRewards()
    }
  }, [status, session, router, page, typeFilter])

  const fetchRewards = async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '10',
        ...(typeFilter && { type: typeFilter })
      })

      const response = await fetch(`/api/student-affairs/rewards?${params}`)
      if (response.ok) {
        const json = await response.json()
        const data = json.success ? json.data : json
        setRewards(data.rewards)
        setTotalPages(data.totalPages)
      }
    } catch (error) {
      console.error('Error fetching rewards:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const url = editingReward 
        ? `/api/student-affairs/rewards/${editingReward.id}`
        : '/api/student-affairs/rewards'
      
      const method = editingReward ? 'PATCH' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        setShowModal(false)
        setEditingReward(null)
        setFormData({
          studentId: '',
          type: 'reward',
          title: '',
          description: '',
          file: '',
          date: ''
        })
        fetchRewards()
        alert(editingReward ? '奖惩记录更新成功' : '奖惩记录创建成功')
      } else {
        const json = await response.json()
        alert(json.error?.message || json.error || '操作失败')
      }
    } catch (error) {
      console.error('Error saving reward:', error)
      alert('操作失败')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个奖惩记录吗？')) return

    try {
      const response = await fetch(`/api/student-affairs/rewards/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchRewards()
        alert('奖惩记录删除成功')
      } else {
        const json = await response.json()
        alert(json.error?.message || json.error || '删除失败')
      }
    } catch (error) {
      console.error('Error deleting reward:', error)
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
          <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">奖惩管理</h1>
          <p className="mt-2 text-sm text-muted">学生奖惩记录管理</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingReward(null)
            setFormData({
              studentId: '',
              type: 'reward',
              title: '',
              description: '',
              file: '',
              date: new Date().toISOString().split('T')[0]
            })
            setShowModal(true)
          }}
          className="btn-academy inline-flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          添加奖惩记录
        </button>
      </div>

      <div className="portal-panel mb-6 p-5">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">类型筛选</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className={inputClass}
            >
              <option value="">全部类型</option>
              <option value="reward">奖励</option>
              <option value="punishment">处分</option>
            </select>
          </div>
          <button type="button" onClick={fetchRewards} className="btn-academy">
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
                <th>类型</th>
                <th>标题</th>
                <th>描述</th>
                <th>日期</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {rewards.map((reward) => (
                <tr key={reward.id}>
                  <td>
                    <div className="font-medium text-ink">{reward.student.name}</div>
                    <div className="text-xs text-muted">{reward.student.studentId} - {reward.student.className}</div>
                  </td>
                  <td>
                    <span className={`rounded-sm border px-2 py-0.5 text-xs ${
                      reward.type === 'reward'
                        ? 'border-navy/30 text-navy'
                        : 'border-border text-muted'
                    }`}>
                      {reward.type === 'reward' ? '奖励' : '处分'}
                    </span>
                  </td>
                  <td>{reward.title}</td>
                  <td>
                    <div className="max-w-xs truncate text-muted">{reward.description}</div>
                  </td>
                  <td>{new Date(reward.date).toLocaleDateString()}</td>
                  <td>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingReward(reward)
                          setFormData({
                            studentId: reward.studentId.toString(),
                            type: reward.type,
                            title: reward.title,
                            description: reward.description,
                            file: reward.file || '',
                            date: new Date(reward.date).toISOString().split('T')[0]
                          })
                          setShowModal(true)
                        }}
                        className="text-sm text-navy hover:underline"
                      >
                        编辑
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(reward.id)}
                        className="text-sm text-muted hover:text-ink hover:underline"
                      >
                        删除
                      </button>
                    </div>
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

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-border bg-surface mx-4 rounded-md">
            <div className="p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-ink">
                  {editingReward ? '编辑奖惩记录' : '添加奖惩记录'}
                </h2>
                <button type="button" onClick={() => setShowModal(false)} className="text-muted hover:text-ink">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">学生ID *</label>
                    <input
                      type="number"
                      value={formData.studentId}
                      onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                      required
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">类型 *</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                      required
                      className={inputClass}
                    >
                      <option value="reward">奖励</option>
                      <option value="punishment">处分</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-ink">标题 *</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      required
                      className={inputClass}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-ink">描述 *</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      required
                      rows={3}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">附件</label>
                    <input
                      type="text"
                      value={formData.file}
                      onChange={(e) => setFormData({...formData, file: e.target.value})}
                      className={inputClass}
                      placeholder="附件URL"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">日期 *</label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-outline">
                    取消
                  </button>
                  <button type="submit" className="btn-academy">
                    {editingReward ? '更新' : '创建'}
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
