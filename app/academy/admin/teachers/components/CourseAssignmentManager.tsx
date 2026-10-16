'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Search, Users, BookOpen, CheckCircle, XCircle } from 'lucide-react'

interface Teacher {
  id: number
  name: string
  teacherId: string
  title?: string
  department?: string
  instrument?: string
  courses: Course[]
}

interface Course {
  id: number
  name: string
  category: string
  subcategory?: string
  level: number
  required: boolean
  maxStudents?: number
  currentStudents: number
  teacherId?: number
  teacher?: {
    name: string
  }
}

export default function CourseAssignmentManager() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [teachersRes, coursesRes] = await Promise.all([
        fetch('/api/admin/teachers'),
        fetch('/api/admin/courses')
      ])

      if (teachersRes.ok && coursesRes.ok) {
        const teachersJson = await teachersRes.json()
        const coursesJson = await coursesRes.json()
        const teachersData = teachersJson.success ? teachersJson.data : teachersJson
        const coursesData = coursesJson.success ? coursesJson.data : coursesJson
        
        setTeachers(teachersData.teachers || [])
        setCourses(coursesData.courses || [])
      }
    } catch (error) {
      console.error('获取数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const assignCourse = async (courseId: number, teacherId: number) => {
    try {
      const response = await fetch('/api/admin/courses/assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseId,
          teacherId
        }),
      })

      if (response.ok) {
        // 更新本地状态
        setCourses(prev => prev.map(course => 
          course.id === courseId 
            ? { ...course, teacherId, teacher: { name: selectedTeacher?.name || '' } }
            : course
        ))
        
        setTeachers(prev => prev.map(teacher => 
          teacher.id === teacherId
            ? { ...teacher, courses: [...teacher.courses, courses.find(c => c.id === courseId)!] }
            : teacher
        ))
      }
    } catch (error) {
      console.error('分配课程失败:', error)
    }
  }

  const unassignCourse = async (courseId: number) => {
    try {
      const response = await fetch('/api/admin/courses/unassign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ courseId }),
      })

      if (response.ok) {
        // 更新本地状态
        setCourses(prev => prev.map(course => 
          course.id === courseId 
            ? { ...course, teacherId: undefined, teacher: undefined }
            : course
        ))
        
        setTeachers(prev => prev.map(teacher => 
          teacher.id === selectedTeacher?.id
            ? { ...teacher, courses: teacher.courses.filter(c => c.id !== courseId) }
            : teacher
        ))
      }
    } catch (error) {
      console.error('取消分配课程失败:', error)
    }
  }

  const filteredTeachers = teachers.filter(teacher =>
    teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.teacherId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.department?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const availableCourses = courses.filter(course => !course.teacherId)
  const assignedCourses = selectedTeacher ? courses.filter(course => course.teacherId === selectedTeacher.id) : []

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            课程分配管理
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 教师列表 */}
            <div>
              <div className="mb-4">
                <Label htmlFor="search">搜索教师</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="按姓名、工号或部门搜索..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredTeachers.map(teacher => (
                  <Card 
                    key={teacher.id}
                    className={`cursor-pointer transition-colors ${
                      selectedTeacher?.id === teacher.id 
                        ? 'bg-blue-50 border-blue-200' 
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedTeacher(teacher)}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold">{teacher.name}</h3>
                          <p className="text-sm text-gray-600">{teacher.teacherId}</p>
                          <div className="flex gap-2 mt-1">
                            {teacher.title && (
                              <Badge variant="secondary">{teacher.title}</Badge>
                            )}
                            {teacher.department && (
                              <Badge variant="outline">{teacher.department}</Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">
                            {teacher.courses.length} 门课程
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* 课程分配 */}
            <div>
              {selectedTeacher ? (
                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-blue-900">{selectedTeacher.name}</h3>
                    <p className="text-sm text-blue-700">{selectedTeacher.teacherId}</p>
                    <div className="flex gap-2 mt-2">
                      {selectedTeacher.title && (
                        <Badge variant="secondary">{selectedTeacher.title}</Badge>
                      )}
                      {selectedTeacher.department && (
                        <Badge variant="outline">{selectedTeacher.department}</Badge>
                      )}
                    </div>
                  </div>

                  {/* 已分配课程 */}
                  <div>
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      已分配课程 ({assignedCourses.length})
                    </h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {assignedCourses.map(course => (
                        <div key={course.id} className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                          <div>
                            <p className="font-medium">{course.name}</p>
                            <p className="text-sm text-gray-600">
                              {course.category} • {course.level}级 • {course.currentStudents}/{course.maxStudents || '∞'}人
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => unassignCourse(course.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 可用课程 */}
                  <div>
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <Users className="h-4 w-4 text-blue-600" />
                      可用课程 ({availableCourses.length})
                    </h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {availableCourses.map(course => (
                        <div key={course.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">{course.name}</p>
                            <p className="text-sm text-gray-600">
                              {course.category} • {course.level}级 • {course.currentStudents}/{course.maxStudents || '∞'}人
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => assignCourse(course.id, selectedTeacher.id)}
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>请选择一个教师来管理课程分配</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


