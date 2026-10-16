"use client"
import { useState } from 'react'
import { EmptyState } from '@/components/academy/states'

interface GradeUpload {
  id: number
  studentId: number
  courseId: number
  teacherId: number
  type: 'daily' | 'midterm' | 'final'
  score: number
  uploaded: boolean
  uploadedAt: string
  approved: boolean
  approvedBy?: number
  approvedAt?: string
  comment?: string
  student: {
    name: string
    studentId: string
  }
  course: {
    name: string
    code: string
  }
  teacher: {
    name: string
    teacherId: string
  }
}

interface GradeApprovalCenterProps {
  gradeData: {
    pending: GradeUpload[]
    approved: GradeUpload[]
    rejected: GradeUpload[]
  }
}

export default function GradeApprovalCenter({ gradeData }: GradeApprovalCenterProps) {
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending')
  const [selectedGrades, setSelectedGrades] = useState<number[]>([])
  const [loading, setLoading] = useState(false)
  const [filterType, setFilterType] = useState<'all' | 'daily' | 'midterm' | 'final'>('all')
  const [filterCourse, setFilterCourse] = useState('')

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'daily': return 'bg-blue-100 text-blue-800'
      case 'midterm': return 'bg-orange-100 text-orange-800'
      case 'final': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'daily': return '日常成绩'
      case 'midterm': return '期中考试'
      case 'final': return '期末考试'
      default: return '其他'
    }
  }

  const getStatusColor = (grade: GradeUpload) => {
    if (grade.approved) return 'bg-green-100 text-green-800'
    if (grade.uploaded && grade.approvedBy) return 'bg-red-100 text-red-800'
    if (grade.uploaded) return 'bg-yellow-100 text-yellow-800'
    return 'bg-gray-100 text-gray-800'
  }

  const getStatusText = (grade: GradeUpload) => {
    if (grade.approved) return '已通过'
    if (grade.uploaded && grade.approvedBy) return '已驳回'
    if (grade.uploaded) return '待审核'
    return '草稿'
  }

  const handleGradeToggle = (gradeId: number) => {
    setSelectedGrades(prev => 
      prev.includes(gradeId) 
        ? prev.filter(id => id !== gradeId)
        : [...prev, gradeId]
    )
  }

  const handleSelectAll = () => {
    const currentGrades = getCurrentGrades()
    setSelectedGrades(currentGrades.map(g => g.id))
  }

  const handleClearSelection = () => {
    setSelectedGrades([])
  }

  const handleBatchApprove = async () => {
    if (selectedGrades.length === 0) {
      alert('请选择要审核的成绩')
      return
    }
    if (!confirm(`将通过已勾选的 ${selectedGrades.length} 条成绩，未勾选的不会处理。确认？`)) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/admin/grades/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gradeUploadIds: selectedGrades,
          approve: true,
          comment: '批量审核通过'
        })
      })
      
      if (response.ok) {
        alert(`已通过 ${selectedGrades.length} 条成绩`)
        setSelectedGrades([])
        window.location.reload()
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '审核失败，请重试')
      }
    } catch (error) {
      alert('审核失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleBatchReject = async () => {
    if (selectedGrades.length === 0) {
      alert('请选择要驳回的成绩')
      return
    }

    const comment = prompt(`将驳回已勾选的 ${selectedGrades.length} 条。请输入驳回原因：`)
    if (!comment) return
    if (!confirm(`确认驳回 ${selectedGrades.length} 条成绩？教师可根据原因修改后重新提交。`)) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/admin/grades/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gradeUploadIds: selectedGrades,
          approve: false,
          comment
        })
      })
      
      if (response.ok) {
        alert(`已驳回 ${selectedGrades.length} 条`)
        setSelectedGrades([])
        window.location.reload()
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

  const getCurrentGrades = () => {
    let grades = []
    switch (activeTab) {
      case 'pending': grades = gradeData?.pending || []; break
      case 'approved': grades = gradeData?.approved || []; break
      case 'rejected': grades = gradeData?.rejected || []; break
    }

    // Apply filters
    if (filterType !== 'all') {
      grades = grades.filter(g => g.type === filterType)
    }
    if (filterCourse) {
      grades = grades.filter(g => 
        g.course.name.toLowerCase().includes(filterCourse.toLowerCase()) ||
        g.course.code.toLowerCase().includes(filterCourse.toLowerCase())
      )
    }

    return grades
  }

  const currentGrades = getCurrentGrades()

  return (
    <div className="space-y-6">
      {/* 标签页 */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {(['pending', 'approved', 'rejected'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab === 'pending' ? '待审核' : tab === 'approved' ? '已审核' : '已拒绝'}
            <span className="ml-2 px-2 py-1 bg-gray-200 rounded-full text-xs">
              {tab === 'pending' ? (gradeData?.pending?.length || 0) : 
               tab === 'approved' ? (gradeData?.approved?.length || 0) : 
               (gradeData?.rejected?.length || 0)}
            </span>
          </button>
        ))}
      </div>

      {/* 筛选器 */}
      <div className="flex flex-col sm:flex-row gap-4">
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as any)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">所有类型</option>
          <option value="daily">日常成绩</option>
          <option value="midterm">期中考试</option>
          <option value="final">期末考试</option>
        </select>

        <input
          type="text"
          placeholder="搜索课程..."
          value={filterCourse}
          onChange={(e) => setFilterCourse(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* 批量操作 */}
      {activeTab === 'pending' && (
        <div className="flex items-center justify-between bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleSelectAll}
              className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              全选
            </button>
            <button
              onClick={handleClearSelection}
              className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              清空选择
            </button>
            <span className="text-sm text-gray-600">
              已选择 {selectedGrades.length} 项
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleBatchApprove}
              disabled={loading || selectedGrades.length === 0}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '处理中...' : '批量通过'}
            </button>
            <button
              onClick={handleBatchReject}
              disabled={loading || selectedGrades.length === 0}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '处理中...' : '批量拒绝'}
            </button>
          </div>
        </div>
      )}

      {/* 成绩列表 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {activeTab === 'pending' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedGrades.length === currentGrades.length && currentGrades.length > 0}
                      onChange={(e) => e.target.checked ? handleSelectAll() : handleClearSelection()}
                      className="rounded"
                    />
                  </th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">学生信息</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">课程信息</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">教师信息</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">成绩类型</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">分数</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">上传时间</th>
                {activeTab !== 'pending' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">审核时间</th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentGrades.map((grade) => (
                <tr key={grade.id} className="hover:bg-gray-50">
                  {activeTab === 'pending' && (
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedGrades.includes(grade.id)}
                        onChange={() => handleGradeToggle(grade.id)}
                        className="rounded"
                      />
                    </td>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{grade.student.name}</div>
                      <div className="text-sm text-gray-500">{grade.student.studentId}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{grade.course.name}</div>
                      <div className="text-sm text-gray-500">{grade.course.code}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{grade.teacher.name}</div>
                      <div className="text-sm text-gray-500">{grade.teacher.teacherId}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(grade.type)}`}>
                      {getTypeLabel(grade.type)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {grade.score}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(grade)}`}>
                      {getStatusText(grade)}
                    </span>
                    {grade.comment && !grade.approved && grade.approvedBy ? (
                      <div className="mt-1 text-xs text-red-700">原因：{grade.comment}</div>
                    ) : null}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(grade.uploadedAt).toLocaleString('zh-CN')}
                  </td>
                  {activeTab !== 'pending' && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {grade.approvedAt ? new Date(grade.approvedAt).toLocaleString('zh-CN') : '-'}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {currentGrades.length === 0 && (
        <EmptyState
          title={
            activeTab === 'pending'
              ? '暂无待审核成绩'
              : activeTab === 'approved'
                ? '暂无已审核成绩'
                : '暂无已拒绝成绩'
          }
          description="请检查筛选条件或联系相关教师"
        />
      )}
    </div>
  )
}


