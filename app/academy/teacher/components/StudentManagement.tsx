"use client"
import { useState } from 'react'

interface Student {
  id: number
  name: string
  studentId: string
  age: number
  major: string
  phone: string
  email: string
  courses: string[]
}

interface CourseGroup {
  type: 'professional' | 'theory' | 'general' | 'orchestra' | 'class'
  label: string
  courses: string[]
  students: Student[]
}

interface StudentManagementProps {
  students: CourseGroup[]
}

export default function StudentManagement({ students }: StudentManagementProps) {
  const [expandedGroups, setExpandedGroups] = useState<{ [key: string]: boolean }>({})
  const [expandedCourses, setExpandedCourses] = useState<{ [key: string]: boolean }>({})
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)

  const getGroupColor = (type: string) => {
    switch (type) {
      case 'professional': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'theory': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'general': return 'bg-green-100 text-green-800 border-green-200'
      case 'orchestra': return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'class': return 'bg-pink-100 text-pink-800 border-pink-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getGroupIcon = (type: string) => {
    switch (type) {
      case 'professional': return '🎼'
      case 'theory': return '📚'
      case 'general': return '🌍'
      case 'orchestra': return '🎺'
      case 'class': return '👥'
      default: return '📋'
    }
  }

  const toggleGroup = (groupType: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupType]: !prev[groupType]
    }))
  }

  const toggleCourse = (courseKey: string) => {
    setExpandedCourses(prev => ({
      ...prev,
      [courseKey]: !prev[courseKey]
    }))
  }

  const filteredStudents = students?.filter(group => 
    group.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    group.courses.some(course => course.toLowerCase().includes(searchTerm.toLowerCase())) ||
    group.students.some(student => 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchTerm.toLowerCase())
    )
  ) || []

  return (
    <div className="space-y-6">
      {/* 搜索栏 */}
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="搜索学生、课程..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="text-sm text-gray-500">
          共 {students?.reduce((total, group) => total + group.students.length, 0) || 0} 名学生
        </div>
      </div>

      {/* 课程分组 */}
      <div className="space-y-4">
        {filteredStudents.map((group) => (
          <div key={group.type} className="border border-gray-200 rounded-lg overflow-hidden">
            {/* 分组标题 */}
            <div 
              className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors border-l-4 ${getGroupColor(group.type)}`}
              onClick={() => toggleGroup(group.type)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{getGroupIcon(group.type)}</span>
                  <div>
                    <h3 className="text-lg font-semibold">{group.label}</h3>
                    <p className="text-sm text-gray-600">{group.courses.length} 门课程 · {group.students.length} 名学生</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">
                    {expandedGroups[group.type] ? '收起' : '展开'}
                  </span>
                  <span className={`transform transition-transform ${expandedGroups[group.type] ? 'rotate-180' : ''}`}>
                    ▼
                  </span>
                </div>
              </div>
            </div>

            {/* 课程列表 */}
            {expandedGroups[group.type] && (
              <div className="bg-gray-50 p-4 space-y-3">
                {group.courses.map((course, index) => {
                  const courseKey = `${group.type}-${index}`
                  const courseStudents = group.students.filter(student => 
                    student.courses.includes(course)
                  )
                  
                  return (
                    <div key={courseKey} className="bg-white rounded-lg border border-gray-200">
                      <div 
                        className="p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => toggleCourse(courseKey)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className="text-lg">📖</span>
                            <div>
                              <h4 className="font-medium text-gray-900">{course}</h4>
                              <p className="text-sm text-gray-600">{courseStudents.length} 名学生</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-500">
                              {expandedCourses[courseKey] ? '收起' : '展开'}
                            </span>
                            <span className={`transform transition-transform ${expandedCourses[courseKey] ? 'rotate-180' : ''}`}>
                              ▼
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 学生列表 */}
                      {expandedCourses[courseKey] && (
                        <div className="border-t border-gray-200 p-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {courseStudents.map((student) => (
                              <div key={student.id} className="border border-border bg-paper p-4 transition-colors hover:border-navy/25">
                                <div className="flex items-start gap-3">
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-border text-sm font-medium text-navy">
                                    {student.name.charAt(0)}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <h5 className="truncate text-sm font-medium text-ink">{student.name}</h5>
                                    <p className="text-xs text-muted">学号: {student.studentId}</p>
                                    <p className="text-xs text-muted">年龄: {student.age}岁</p>
                                    <p className="text-xs text-muted">专业: {student.major}</p>
                                    <div className="mt-2 space-y-1">
                                      <p className="text-xs text-muted">{student.phone}</p>
                                      <p className="text-xs text-muted">{student.email}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          {courseStudents.length === 0 && (
                            <div className="text-center py-8 text-gray-500">
                              该课程暂无学生
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredStudents.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">未找到相关学生</div>
          <div className="text-gray-400 text-sm mt-2">请尝试其他搜索关键词</div>
        </div>
      )}
    </div>
  )
}


