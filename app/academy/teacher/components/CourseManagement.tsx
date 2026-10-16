"use client"
import { useState } from 'react'
import { Calendar, MapPin } from 'lucide-react'

interface Course {
  id: number
  name: string
  type: 'professional' | 'theory' | 'general'
  schedule: {
    day: string
    time: string
    duration: number // in minutes
  }
  students: number
  location: string
  editable: boolean
}

interface CourseManagementProps {
  courses: Course[]
}

export default function CourseManagement({ courses }: CourseManagementProps) {
  const [editingCourse, setEditingCourse] = useState<number | null>(null)
  const [editedSchedule, setEditedSchedule] = useState<{ day: string; time: string; duration: number } | null>(null)
  const [loading, setLoading] = useState(false)

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'professional': return 'bg-navy/5 text-navy'
      case 'theory': return 'bg-brass/15 text-ink'
      case 'general': return 'bg-paper text-muted'
      default: return 'bg-paper text-muted'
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

  const handleEditTime = (course: Course) => {
    setEditingCourse(course.id)
    setEditedSchedule({
      day: course.schedule.day,
      time: course.schedule.time,
      duration: course.schedule.duration
    })
  }

  const handleSaveTime = async (courseId: number) => {
    if (!editedSchedule) return
    
    setLoading(true)
    try {
      const response = await fetch('/api/teacher/updateCourse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          schedule: editedSchedule
        })
      })
      
      if (response.ok) {
        // Show success toast
        alert('课程时间修改成功！')
        setEditingCourse(null)
        setEditedSchedule(null)
        // Refresh the page or update state
        window.location.reload()
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '修改失败，请重试')
      }
    } catch (error) {
      alert('修改失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelEdit = () => {
    setEditingCourse(null)
    setEditedSchedule(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold text-ink">我的课程</h2>
        <div className="text-sm text-muted">
          共 {courses.length} 门课程
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {courses.map((course) => (
          <div key={course.id} className="border border-border bg-paper p-5">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="mb-2 font-serif text-lg font-semibold text-ink">{course.name}</h3>
                <div className="mb-2 flex items-center gap-2">
                  <span className={`status-pill border border-border ${getTypeColor(course.type)}`}>
                    {getTypeLabel(course.type)}
                  </span>
                  <span className="text-sm text-muted">学生 {course.students} 人</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 shrink-0 text-muted" />
                <span className="text-sm text-ink">
                  {editingCourse === course.id ? (
                    <div className="flex items-center gap-2">
                      <select 
                        value={editedSchedule?.day || course.schedule.day}
                        onChange={(e) => setEditedSchedule(prev => prev ? {...prev, day: e.target.value} : null)}
                        className="rounded-sm border border-border bg-surface px-2 py-1 text-sm"
                      >
                        <option value="周一">周一</option>
                        <option value="周二">周二</option>
                        <option value="周三">周三</option>
                        <option value="周四">周四</option>
                        <option value="周五">周五</option>
                        <option value="周六">周六</option>
                        <option value="周日">周日</option>
                      </select>
                      <input 
                        type="time"
                        value={editedSchedule?.time || course.schedule.time}
                        onChange={(e) => setEditedSchedule(prev => prev ? {...prev, time: e.target.value} : null)}
                        className="rounded-sm border border-border bg-surface px-2 py-1 text-sm"
                      />
                      <select 
                        value={editedSchedule?.duration || course.schedule.duration}
                        onChange={(e) => setEditedSchedule(prev => prev ? {...prev, duration: parseInt(e.target.value)} : null)}
                        className="rounded-sm border border-border bg-surface px-2 py-1 text-sm"
                      >
                        <option value="45">45分钟</option>
                        <option value="90">90分钟</option>
                        <option value="135">135分钟</option>
                        <option value="180">180分钟</option>
                      </select>
                    </div>
                  ) : (
                    `${course.schedule.day} ${course.schedule.time} (${course.schedule.duration}分钟)`
                  )}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-muted" />
                <span className="text-sm text-ink">{course.location}</span>
              </div>
            </div>

            {editingCourse === course.id ? (
              <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
                <button
                  onClick={() => handleSaveTime(course.id)}
                  disabled={loading}
                  className="btn-academy disabled:opacity-50"
                >
                  {loading ? '保存中...' : '保存修改'}
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="btn-outline"
                >
                  取消
                </button>
              </div>
            ) : (
              <div className="mt-4 border-t border-border pt-4">
                {course.editable ? (
                  <button
                    onClick={() => handleEditTime(course)}
                    className="btn-academy"
                  >
                    调整时间
                  </button>
                ) : (
                  <span className="text-sm text-muted">时间固定，不可修改</span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {courses.length === 0 && (
        <div className="py-12 text-center">
          <div className="text-lg text-muted">暂无课程</div>
          <div className="mt-2 text-sm text-muted">请联系教务处分配课程</div>
        </div>
      )}
    </div>
  )
}


