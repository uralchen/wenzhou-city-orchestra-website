"use client"
import { useState } from 'react'

interface Teacher {
  id: number
  name: string
  teacherId: string
  department: string
  title: string
  email?: string
  phone?: string
  isActive: boolean
  tags?: string
  courses: {
    id: number
    name: string
    code: string
  }[]
  role?: {
    name: string
    permissions: {
      permission: string
    }[]
  }
}

interface TeacherManagementProps {
  teacherData: {
    teachers: Teacher[]
    total: number
    active: number
    inactive: number
  }
}

export default function TeacherManagement({ teacherData }: TeacherManagementProps) {
  const [teachers, setTeachers] = useState(teacherData?.teachers || [])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all')
  const [filterDepartment, setFilterDepartment] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null)

  const departments = Array.from(new Set(teachers.map(t => t.department)))

  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch = teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         teacher.teacherId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         teacher.department.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'active' && teacher.isActive) ||
                         (filterStatus === 'inactive' && !teacher.isActive)
    const matchesDepartment = !filterDepartment || teacher.department === filterDepartment

    return matchesSearch && matchesStatus && matchesDepartment
  })

  const handleToggleActive = async (teacherId: number) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/teacher/${teacherId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !teachers.find(t => t.id === teacherId)?.isActive })
      })
      
      if (response.ok) {
        setTeachers(prev => prev.map(t => 
          t.id === teacherId ? { ...t, isActive: !t.isActive } : t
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

  const handleDeleteTeacher = async (teacherId: number) => {
    if (!confirm('确定要删除该教师吗？此操作不可撤销。')) return

    setLoading(true)
    try {
      const response = await fetch(`/api/admin/teacher/${teacherId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        setTeachers(prev => prev.filter(t => t.id !== teacherId))
        alert('教师删除成功！')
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

  const handleAddTeacher = async (formData: any) => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        const json = await response.json()
        const newTeacher = json.success ? json.data : json
        setTeachers(prev => [...prev, newTeacher])
        setShowAddForm(false)
        alert('教师添加成功！')
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '添加失败，请重试')
      }
    } catch (error) {
      alert('添加失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateTeacher = async (teacherId: number, formData: any) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/teacher/${teacherId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        const json = await response.json()
        const updatedTeacher = json.success ? json.data : json
        setTeachers(prev => prev.map(t => t.id === teacherId ? updatedTeacher : t))
        setEditingTeacher(null)
        alert('教师信息更新成功！')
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-blue-600">{teacherData?.total || 0}</div>
          <div className="text-sm text-blue-800">总教师数</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-green-600">{teacherData?.active || 0}</div>
          <div className="text-sm text-green-800">在职教师</div>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-gray-600">{teacherData?.inactive || 0}</div>
          <div className="text-sm text-gray-800">离职教师</div>
        </div>
      </div>

      {/* 操作栏 */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="搜索教师..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">所有状态</option>
            <option value="active">在职</option>
            <option value="inactive">离职</option>
          </select>
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">所有部门</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          添加教师
        </button>
      </div>

      {/* 教师列表 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">教师信息</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">部门/职称</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">联系方式</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">授课课程</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">角色权限</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTeachers.map((teacher) => (
                <tr key={teacher.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{teacher.name}</div>
                      <div className="text-sm text-gray-500">工号: {teacher.teacherId}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm text-gray-900">{teacher.department}</div>
                      <div className="text-sm text-gray-500">{teacher.title}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      {teacher.email && <div className="text-sm text-gray-900">{teacher.email}</div>}
                      {teacher.phone && <div className="text-sm text-gray-500">{teacher.phone}</div>}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {teacher.courses.length > 0 ? (
                        <div className="space-y-1">
                          {teacher.courses.slice(0, 2).map(course => (
                            <div key={course.id} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              {course.name}
                            </div>
                          ))}
                          {teacher.courses.length > 2 && (
                            <div className="text-xs text-gray-500">+{teacher.courses.length - 2} 更多</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">暂无课程</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm text-gray-900">{teacher.role?.name || '普通教师'}</div>
                      <div className="text-xs text-gray-500">
                        {teacher.role?.permissions?.length || 0} 项权限
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      teacher.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {teacher.isActive ? '在职' : '离职'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => setEditingTeacher(teacher)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      编辑
                    </button>
                    <button
                      onClick={() => handleToggleActive(teacher.id)}
                      disabled={loading}
                      className="text-yellow-600 hover:text-yellow-900 disabled:opacity-50"
                    >
                      {teacher.isActive ? '停用' : '启用'}
                    </button>
                    <button
                      onClick={() => handleDeleteTeacher(teacher.id)}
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

      {filteredTeachers.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">未找到符合条件的教师</div>
          <div className="text-gray-400 text-sm mt-2">请调整搜索条件或添加新教师</div>
        </div>
      )}

      {/* 添加教师表单 */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium mb-4">添加教师</h3>
            <form onSubmit={(e) => {
              e.preventDefault()
              const formData = new FormData(e.target as HTMLFormElement)
              handleAddTeacher(Object.fromEntries(formData))
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">姓名</label>
                  <input name="name" required className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">工号</label>
                  <input name="teacherId" required className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">部门</label>
                  <input name="department" required className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">职称</label>
                  <input name="title" className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">邮箱</label>
                  <input name="email" type="email" className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">电话</label>
                  <input name="phone" className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">密码</label>
                  <input name="password" type="password" required className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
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
                  {loading ? '添加中...' : '添加'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 编辑教师表单 */}
      {editingTeacher && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium mb-4">编辑教师</h3>
            <form onSubmit={(e) => {
              e.preventDefault()
              const formData = new FormData(e.target as HTMLFormElement)
              handleUpdateTeacher(editingTeacher.id, Object.fromEntries(formData))
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">姓名</label>
                  <input name="name" defaultValue={editingTeacher.name} required className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">工号</label>
                  <input name="teacherId" defaultValue={editingTeacher.teacherId} required className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">部门</label>
                  <input name="department" defaultValue={editingTeacher.department} required className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">职称</label>
                  <input name="title" defaultValue={editingTeacher.title} className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">邮箱</label>
                  <input name="email" type="email" defaultValue={editingTeacher.email} className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">电话</label>
                  <input name="phone" defaultValue={editingTeacher.phone} className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">标签</label>
                  <input name="tags" defaultValue={editingTeacher.tags} className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2" placeholder="用逗号分隔" />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingTeacher(null)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
                >
                  {loading ? '更新中...' : '更新'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}


