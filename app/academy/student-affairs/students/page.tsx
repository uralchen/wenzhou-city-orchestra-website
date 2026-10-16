"use client"
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Upload, Plus, X } from 'lucide-react'
import ImportModal from '@/components/ImportModal'

interface Student {
  id: number
  studentId: string
  name: string
  gender: string
  major: string
  minor: string
  className: string
  admissionYear: number
  status: string
  photo: string
  contactPhone: string
  address: string
  notes: string
  createdAt: string
  updatedAt: string
}

const emptyForm = {
  studentId: '',
  name: '',
  idCardLast6: '',
  password: '',
  gender: '',
  major: '',
  minor: '',
  className: '',
  admissionYear: '',
  status: 'active',
  contactPhone: '',
  address: '',
  notes: ''
}

const inputClass =
  'w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-navy'

export default function StudentManagement() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [formData, setFormData] = useState(emptyForm)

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

      fetchStudents()
    }
  }, [status, session, router, page, search, statusFilter])

  const fetchStudents = async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '10',
        ...(search && { search }),
        ...(statusFilter && { status: statusFilter })
      })

      const response = await fetch(`/api/student-affairs/students?${params}`)
      if (response.ok) {
        const json = await response.json()
        const data = json.success ? json.data : json
        setStudents(data.students)
        setTotalPages(data.totalPages)
      }
    } catch (error) {
      console.error('Error fetching students:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const url = editingStudent 
        ? `/api/student-affairs/students/${editingStudent.id}`
        : '/api/student-affairs/students'
      
      const method = editingStudent ? 'PATCH' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        setShowModal(false)
        setEditingStudent(null)
        setFormData(emptyForm)
        fetchStudents()
        alert(editingStudent ? '学生信息更新成功' : '学生创建成功')
      } else {
        const json = await response.json()
        alert(json.error?.message || json.error || '操作失败')
      }
    } catch (error) {
      console.error('Error saving student:', error)
      alert('操作失败')
    }
  }

  const handleEdit = (student: Student) => {
    setEditingStudent(student)
    setFormData({
      studentId: student.studentId,
      name: student.name,
      idCardLast6: '',
      password: '',
      gender: student.gender || '',
      major: student.major || '',
      minor: student.minor || '',
      className: student.className || '',
      admissionYear: student.admissionYear?.toString() || '',
      status: student.status,
      contactPhone: student.contactPhone || '',
      address: student.address || '',
      notes: student.notes || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个学生吗？')) return

    try {
      const response = await fetch(`/api/student-affairs/students/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchStudents()
        alert('学生删除成功')
      } else {
        const json = await response.json()
        alert(json.error?.message || json.error || '删除失败')
      }
    } catch (error) {
      console.error('Error deleting student:', error)
      alert('删除失败')
    }
  }

  const statusLabel = (s: string) =>
    s === 'active' ? '在校' : s === 'suspended' ? '休学' : '毕业'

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
          <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">学生管理</h1>
          <p className="mt-2 text-sm text-muted">学生信息管理与档案维护</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="btn-outline inline-flex items-center gap-2"
          >
            <Upload className="h-4 w-4" />
            批量导入
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingStudent(null)
              setFormData(emptyForm)
              setShowModal(true)
            }}
            className="btn-academy inline-flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            添加学生
          </button>
        </div>
      </div>

      <div className="portal-panel mb-6 p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">搜索</label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="学号、姓名、专业、班级"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">状态</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={inputClass}
            >
              <option value="">全部状态</option>
              <option value="active">在校</option>
              <option value="suspended">休学</option>
              <option value="graduated">毕业</option>
            </select>
          </div>
          <div className="flex items-end">
            <button type="button" onClick={fetchStudents} className="btn-academy w-full">
              搜索
            </button>
          </div>
        </div>
      </div>

      <div className="portal-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>学生信息</th>
                <th>专业班级</th>
                <th>状态</th>
                <th>联系方式</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-border bg-paper text-sm font-medium text-navy">
                        {student.name.charAt(0)}
                      </span>
                      <div>
                        <div className="font-medium text-ink">{student.name}</div>
                        <div className="text-xs text-muted">{student.studentId}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="text-ink">{student.major}</div>
                    <div className="text-xs text-muted">{student.className}</div>
                  </td>
                  <td>
                    <span className="rounded-sm border border-border px-2 py-0.5 text-xs text-muted">
                      {statusLabel(student.status)}
                    </span>
                  </td>
                  <td>{student.contactPhone || '-'}</td>
                  <td>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => handleEdit(student)}
                        className="text-sm text-navy hover:underline"
                      >
                        编辑
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(student.id)}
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
                  {editingStudent ? '编辑学生' : '添加学生'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-muted hover:text-ink"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">学号 *</label>
                    <input type="text" value={formData.studentId} onChange={(e) => setFormData({...formData, studentId: e.target.value})} required className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">姓名 *</label>
                    <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">身份证后6位 *</label>
                    <input type="text" value={formData.idCardLast6} onChange={(e) => setFormData({...formData, idCardLast6: e.target.value})} required className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">密码 *</label>
                    <input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required={!editingStudent} className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">性别</label>
                    <select value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})} className={inputClass}>
                      <option value="">请选择</option>
                      <option value="男">男</option>
                      <option value="女">女</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">主修专业</label>
                    <input type="text" value={formData.major} onChange={(e) => setFormData({...formData, major: e.target.value})} className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">辅修专业</label>
                    <input type="text" value={formData.minor} onChange={(e) => setFormData({...formData, minor: e.target.value})} className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">班级</label>
                    <input type="text" value={formData.className} onChange={(e) => setFormData({...formData, className: e.target.value})} className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">入学年份</label>
                    <input type="number" value={formData.admissionYear} onChange={(e) => setFormData({...formData, admissionYear: e.target.value})} className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">状态</label>
                    <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className={inputClass}>
                      <option value="active">在校</option>
                      <option value="suspended">休学</option>
                      <option value="graduated">毕业</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-ink">联系电话</label>
                    <input type="tel" value={formData.contactPhone} onChange={(e) => setFormData({...formData, contactPhone: e.target.value})} className={inputClass} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-ink">地址</label>
                    <input type="text" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className={inputClass} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-ink">备注</label>
                    <textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} rows={3} className={inputClass} />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-outline">
                    取消
                  </button>
                  <button type="submit" className="btn-academy">
                    {editingStudent ? '更新' : '创建'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ImportModal 
        open={importModalOpen} 
        onClose={() => setImportModalOpen(false)} 
        type="student" 
      />
    </div>
  )
}
