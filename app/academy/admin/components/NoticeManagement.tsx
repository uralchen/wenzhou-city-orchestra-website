"use client"
import { useState } from 'react'
import { EmptyState } from '@/components/academy/states'

interface Notice {
  id: number
  title: string
  content: string
  category: 'public' | 'student'
  department?: string
  imageUrl?: string
  isRead: boolean
  createdAt: string
  updatedAt: string
  publishedAt?: string
  isImportant: boolean
  readReceipt: boolean
  attachments?: {
    id: number
    filename: string
    url: string
  }[]
}

interface NoticeManagementProps {
  noticeData: {
    notices: Notice[]
    total: number
    public: number
    student: number
    important: number
  }
}

export default function NoticeManagement({ noticeData }: NoticeManagementProps) {
  const [notices, setNotices] = useState(noticeData?.notices || [])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState<'all' | 'public' | 'student'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null)

  const filteredNotices = notices.filter(notice => {
    const matchesSearch = notice.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notice.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notice.department?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === 'all' || notice.category === filterCategory
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'published' && notice.publishedAt) ||
                         (filterStatus === 'draft' && !notice.publishedAt)

    return matchesSearch && matchesCategory && matchesStatus
  })

  const handlePublishNotice = async (noticeId: number) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/notices/${noticeId}/publish`, {
        method: 'POST'
      })
      
      if (response.ok) {
        setNotices(prev => prev.map(n => 
          n.id === noticeId ? { ...n, publishedAt: new Date().toISOString() } : n
        ))
        alert('公告发布成功！')
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '发布失败，请重试')
      }
    } catch (error) {
      alert('发布失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleUnpublishNotice = async (noticeId: number) => {
    if (!confirm('确定要撤回该公告吗？')) return

    setLoading(true)
    try {
      const response = await fetch(`/api/admin/notices/${noticeId}/unpublish`, {
        method: 'POST'
      })
      
      if (response.ok) {
        setNotices(prev => prev.map(n => 
          n.id === noticeId ? { ...n, publishedAt: undefined } : n
        ))
        alert('公告已撤回！')
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '撤回失败，请重试')
      }
    } catch (error) {
      alert('撤回失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteNotice = async (noticeId: number) => {
    if (!confirm('确定要删除该公告吗？此操作不可撤销。')) return

    setLoading(true)
    try {
      const response = await fetch(`/api/admin/notices/${noticeId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        setNotices(prev => prev.filter(n => n.id !== noticeId))
        alert('公告删除成功！')
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '删除失败，请重试')
      }
    } catch (error) {
      alert('删除失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleImportant = async (noticeId: number) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/notices/${noticeId}/important`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          isImportant: !notices.find(n => n.id === noticeId)?.isImportant 
        })
      })
      
      if (response.ok) {
        setNotices(prev => prev.map(n => 
          n.id === noticeId ? { ...n, isImportant: !n.isImportant } : n
        ))
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '操作失败，请重试')
      }
    } catch (error) {
      alert('操作失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleAddNotice = async (formData: any) => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        const json = await response.json()
        const newNotice = json.success ? json.data : json
        setNotices(prev => [newNotice, ...prev])
        setShowAddForm(false)
        alert('公告创建成功！')
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '创建失败，请重试')
      }
    } catch (error) {
      alert('创建失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateNotice = async (noticeId: number, formData: any) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/notices/${noticeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        const json = await response.json()
        const updatedNotice = json.success ? json.data : json
        setNotices(prev => prev.map(n => n.id === noticeId ? updatedNotice : n))
        setEditingNotice(null)
        alert('公告更新成功！')
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '更新失败，请重试')
      }
    } catch (error) {
      alert('更新失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* 统计信息 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-blue-600">{noticeData?.total || 0}</div>
          <div className="text-sm text-blue-800">总公告数</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-green-600">{noticeData?.public || 0}</div>
          <div className="text-sm text-green-800">公开公告</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-purple-600">{noticeData?.student || 0}</div>
          <div className="text-sm text-purple-800">学生公告</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-red-600">{noticeData?.important || 0}</div>
          <div className="text-sm text-red-800">重要公告</div>
        </div>
      </div>

      {/* 操作栏 */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="搜索公告..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">所有类型</option>
            <option value="public">公开公告</option>
            <option value="student">学生公告</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">所有状态</option>
            <option value="published">已发布</option>
            <option value="draft">草稿</option>
          </select>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          发布公告
        </button>
      </div>

      {/* 公告列表 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">公告信息</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">发布时间</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">重要程度</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredNotices.map((notice) => (
                <tr key={notice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900 flex items-center">
                        {notice.title}
                        {notice.isImportant && (
                          <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">重要</span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500 mt-1 line-clamp-2">
                        {notice.content.substring(0, 100)}...
                      </div>
                      {notice.department && (
                        <div className="text-xs text-gray-400 mt-1">
                          发布部门: {notice.department}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      notice.category === 'public' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {notice.category === 'public' ? '公开公告' : '学生公告'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      notice.publishedAt 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {notice.publishedAt ? '已发布（全站可见）' : '草稿（未对受众公开）'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {notice.publishedAt 
                      ? new Date(notice.publishedAt).toLocaleString('zh-CN')
                      : '未发布'
                    }
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleToggleImportant(notice.id)}
                      disabled={loading}
                      className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                        notice.isImportant
                          ? 'bg-red-100 text-red-800 hover:bg-red-200'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      } disabled:opacity-50`}
                    >
                      {notice.isImportant ? '重要' : '普通'}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => setEditingNotice(notice)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      编辑
                    </button>
                    {notice.publishedAt ? (
                      <button
                        onClick={() => handleUnpublishNotice(notice.id)}
                        disabled={loading}
                        className="text-yellow-600 hover:text-yellow-900 disabled:opacity-50"
                      >
                        撤回
                      </button>
                    ) : (
                      <button
                        onClick={() => handlePublishNotice(notice.id)}
                        disabled={loading}
                        className="text-green-600 hover:text-green-900 disabled:opacity-50"
                      >
                        发布
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteNotice(notice.id)}
                      disabled={loading}
                      className="text-red-600 hover:text-red-900 disabled:opacity-50"
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredNotices.length === 0 && (
        <EmptyState
          title="未找到符合条件的公告"
          description="请调整搜索条件或发布新公告"
        />
      )}

      {/* 发布公告表单 */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-medium mb-4">发布公告</h3>
            <form onSubmit={(e) => {
              e.preventDefault()
              const formData = new FormData(e.target as HTMLFormElement)
              handleAddNotice(Object.fromEntries(formData))
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">公告标题</label>
                  <input name="title" required className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">公告类型</label>
                  <select name="category" required className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2">
                    <option value="public">公开公告</option>
                    <option value="student">学生公告</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">发布部门</label>
                  <input name="department" className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">公告内容</label>
                  <textarea 
                    name="content" 
                    required 
                    rows={6}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">图片链接</label>
                  <input name="imageUrl" type="url" className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input name="isImportant" type="checkbox" className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">重要公告</span>
                  </label>
                  <label className="flex items-center">
                    <input name="readReceipt" type="checkbox" className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">需要回执</span>
                  </label>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
                >
                  {loading ? '发布中...' : '发布公告'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 编辑公告表单 */}
      {editingNotice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-medium mb-4">编辑公告</h3>
            <form onSubmit={(e) => {
              e.preventDefault()
              const formData = new FormData(e.target as HTMLFormElement)
              handleUpdateNotice(editingNotice.id, Object.fromEntries(formData))
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">公告标题</label>
                  <input name="title" defaultValue={editingNotice.title} required className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">公告类型</label>
                  <select name="category" defaultValue={editingNotice.category} required className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2">
                    <option value="public">公开公告</option>
                    <option value="student">学生公告</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">发布部门</label>
                  <input name="department" defaultValue={editingNotice.department} className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">公告内容</label>
                  <textarea 
                    name="content" 
                    defaultValue={editingNotice.content}
                    required 
                    rows={6}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">图片链接</label>
                  <input name="imageUrl" type="url" defaultValue={editingNotice.imageUrl} className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input name="isImportant" type="checkbox" defaultChecked={editingNotice.isImportant} className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">重要公告</span>
                  </label>
                  <label className="flex items-center">
                    <input name="readReceipt" type="checkbox" defaultChecked={editingNotice.readReceipt} className="rounded" />
                    <span className="ml-2 text-sm text-gray-700">需要回执</span>
                  </label>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingNotice(null)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
                >
                  {loading ? '更新中...' : '更新公告'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}


