"use client"
import { useState } from 'react'
import { EmptyState } from '@/components/academy/states'

interface Student {
  id: number
  studentId: string
  name: string
  major: string
  level: number
}

interface Course {
  id: number
  name: string
  code: string
  type: string
  level: number
  maxStudents: number
  currentStudents: number
}

interface PushAvailable {
  id: number
  studentId: number
  courseIds: string
  validUntil?: string
  createdBy: number
  createdAt: string
}

interface PushAvailableManagementProps {
  pushData: {
    students: Student[]
    courses: Course[]
    pushHistory: PushAvailable[]
  }
}

export default function PushAvailableManagement({ pushData }: PushAvailableManagementProps) {
  const [loading, setLoading] = useState(false)
  const [selectedStudents, setSelectedStudents] = useState<number[]>([])
  const [selectedCourses, setSelectedCourses] = useState<number[]>([])
  const [validUntil, setValidUntil] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')

  const handleStudentToggle = (studentId: number) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    )
  }

  const handleCourseToggle = (courseId: number) => {
    setSelectedCourses(prev => 
      prev.includes(courseId) 
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    )
  }

  const handleSelectAllStudents = () => {
    const filteredStudents = getFilteredStudents()
    setSelectedStudents(filteredStudents.map(s => s.id))
  }

  const handleClearStudents = () => {
    setSelectedStudents([])
  }

  const handleSelectAllCourses = () => {
    const filteredCourses = getFilteredCourses()
    setSelectedCourses(filteredCourses.map(c => c.id))
  }

  const handleClearCourses = () => {
    setSelectedCourses([])
  }

  const getFilteredStudents = () => {
    let filtered = pushData?.students || []
    
    if (searchTerm) {
      filtered = filtered.filter(student => 
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.major.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    return filtered
  }

  const getFilteredCourses = () => {
    let filtered = pushData?.courses || []
    
    if (filterType !== 'all') {
      filtered = filtered.filter(course => course.type === filterType)
    }
    
    return filtered
  }

  const handlePushCourses = async () => {
    if (selectedStudents.length === 0) {
      alert('请选择学生')
      return
    }
    if (selectedCourses.length === 0) {
      alert('请选择课程')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/admin/push-available', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentIds: selectedStudents,
          courseIds: selectedCourses,
          validUntil: validUntil || null
        })
      })
      
      if (response.ok) {
        alert('课程推送成功！')
        setSelectedStudents([])
        setSelectedCourses([])
        setValidUntil('')
        window.location.reload()
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '推送失败，请重试')
      }
    } catch (error) {
      alert('推送失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'professional': return 'bg-blue-100 text-blue-800'
      case 'theory': return 'bg-orange-100 text-orange-800'
      case 'general': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'professional': return '专业课'
      case 'theory': return '理论课'
      case 'general': return '通识课'
      default: return '其他'
    }
  }

  return (
    <div className="space-y-6">
      {/* 推送课程表单 */}
      <div className="border border-border bg-paper p-6">
        <h2 className="mb-4 font-serif text-xl font-semibold text-ink">推送课程给学生</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 学生选择 */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">选择学生</h3>
              <div className="flex space-x-2">
                <button
                  onClick={handleSelectAllStudents}
                  className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  全选
                </button>
                <button
                  onClick={handleClearStudents}
                  className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  清空
                </button>
              </div>
            </div>
            
            <div className="mb-4">
              <input
                type="text"
                placeholder="搜索学生..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
              {getFilteredStudents().map(student => (
                <div
                  key={student.id}
                  className={`p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                    selectedStudents.includes(student.id) ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                  onClick={() => handleStudentToggle(student.id)}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={selectedStudents.includes(student.id)}
                      onChange={() => handleStudentToggle(student.id)}
                      className="rounded"
                    />
                    <div>
                      <p className="font-medium text-gray-900">{student.name}</p>
                      <p className="text-sm text-gray-500">{student.studentId} · {student.major} · 阶段{student.level}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <p className="text-sm text-gray-500 mt-2">已选择 {selectedStudents.length} 名学生</p>
          </div>

          {/* 课程选择 */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">选择课程</h3>
              <div className="flex space-x-2">
                <button
                  onClick={handleSelectAllCourses}
                  className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  全选
                </button>
                <button
                  onClick={handleClearCourses}
                  className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  清空
                </button>
              </div>
            </div>
            
            <div className="mb-4">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">所有课程</option>
                <option value="professional">专业课</option>
                <option value="theory">理论课</option>
                <option value="general">通识课</option>
              </select>
            </div>
            
            <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
              {getFilteredCourses().map(course => (
                <div
                  key={course.id}
                  className={`p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                    selectedCourses.includes(course.id) ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                  onClick={() => handleCourseToggle(course.id)}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={selectedCourses.includes(course.id)}
                      onChange={() => handleCourseToggle(course.id)}
                      className="rounded"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <p className="font-medium text-gray-900">{course.name}</p>
                        <span className={`px-2 py-1 rounded text-xs ${getTypeColor(course.type)}`}>
                          {getTypeLabel(course.type)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">{course.code} · 阶段{course.level} · {course.currentStudents}/{course.maxStudents}人</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <p className="text-sm text-gray-500 mt-2">已选择 {selectedCourses.length} 门课程</p>
          </div>
        </div>

        {/* 有效期设置 */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">有效期（可选）</label>
          <input
            type="datetime-local"
            value={validUntil}
            onChange={(e) => setValidUntil(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-sm text-gray-500 mt-1">留空表示永久有效</p>
        </div>

        {/* 推送按钮 */}
        <div className="mt-6">
          <button
            onClick={handlePushCourses}
            disabled={loading || selectedStudents.length === 0 || selectedCourses.length === 0}
            className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? '推送中...' : '推送课程'}
          </button>
        </div>
      </div>

      {/* 推送历史 */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">推送历史</h2>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">学生</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">课程数量</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">有效期</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {(pushData?.pushHistory || []).map((push) => {
                const courseIds = JSON.parse(push.courseIds)
                const student = pushData?.students?.find(s => s.id === push.studentId)
                const isExpired = push.validUntil && new Date(push.validUntil) < new Date()
                
                return (
                  <tr key={push.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {student?.name || '未知学生'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {courseIds.length} 门课程
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {push.validUntil ? new Date(push.validUntil).toLocaleString('zh-CN') : '永久有效'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(push.createdAt).toLocaleString('zh-CN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        isExpired ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {isExpired ? '已过期' : '有效'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {(!pushData?.pushHistory || pushData.pushHistory.length === 0) && (
          <EmptyState
            title="暂无推送记录"
            description="向学生推送可选课程后，记录将显示在这里。"
          />
        )}
      </div>
    </div>
  )
}


