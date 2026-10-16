"use client"
import { useState } from 'react'

interface ScheduleItem {
  id: number
  course: string
  type: 'professional' | 'theory' | 'general' | 'orchestra' | 'class'
  day: string
  time: string
  duration: number
  location: string
  students: number
}

interface TeacherScheduleProps {
  schedule: {
    items: ScheduleItem[]
  }
}

export default function TeacherSchedule({ schedule }: TeacherScheduleProps) {
  const [currentWeek, setCurrentWeek] = useState(0)
  const [viewMode, setViewMode] = useState<'week' | 'day'>('week')

  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const timeSlots = [
    '08:00', '08:45', '08:55', '09:40', '10:00', '10:45', '10:55', '11:40',
    '13:30', '14:15', '14:25', '15:10', '15:30', '16:15', '16:25', '17:10',
    '18:30', '20:30'
  ]

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'professional': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'theory': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'general': return 'bg-green-100 text-green-800 border-green-200'
      case 'orchestra': return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'class': return 'bg-pink-100 text-pink-800 border-pink-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'professional': return '🎼'
      case 'theory': return '📚'
      case 'general': return '🌍'
      case 'orchestra': return '🎺'
      case 'class': return '👥'
      default: return '📋'
    }
  }

  const exportToPDF = async () => {
    try {
      const response = await fetch('/api/teacher/exportSchedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format: 'pdf' })
      })
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = '教师课表.pdf'
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '导出失败，请重试')
      }
    } catch (error) {
      alert('导出失败，请重试')
    }
  }

  const getScheduleForDay = (day: string) => {
    return schedule?.items?.filter(item => item.day === day) || []
  }

  const getScheduleForTime = (day: string, time: string) => {
    return getScheduleForDay(day).filter(item => item.time === time)
  }

  return (
    <div className="space-y-6">
      {/* 工具栏 */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold text-gray-900">我的课表</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('week')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'week' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              周视图
            </button>
            <button
              onClick={() => setViewMode('day')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'day' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              日视图
            </button>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={exportToPDF}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center space-x-2"
          >
            <span>📄</span>
            <span>导出PDF</span>
          </button>
        </div>
      </div>

      {/* 周视图 */}
      {viewMode === 'week' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider w-20">时间</th>
                  {days.map(day => (
                    <th key={day} className="px-4 py-3 text-center text-sm font-medium text-gray-500 uppercase tracking-wider min-w-32">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {timeSlots.map(time => (
                  <tr key={time}>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 bg-gray-50">{time}</td>
                    {days.map(day => (
                      <td key={`${day}-${time}`} className="px-2 py-3 border-r border-gray-200">
                        <div className="space-y-1">
                          {getScheduleForTime(day, time).map(item => (
                            <div
                              key={item.id}
                              className={`p-2 rounded-lg border text-xs ${getTypeColor(item.type)}`}
                            >
                              <div className="flex items-center space-x-1 mb-1">
                                <span>{getTypeIcon(item.type)}</span>
                                <span className="font-medium truncate">{item.course}</span>
                              </div>
                              <div className="text-xs opacity-75">
                                {item.location} · {item.students}人
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 日视图 */}
      {viewMode === 'day' && (
        <div className="space-y-4">
          {days.map(day => {
            const daySchedule = getScheduleForDay(day)
            if (daySchedule.length === 0) return null

            return (
              <div key={day} className="bg-white rounded-lg shadow border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">{day}</h3>
                  <p className="text-sm text-gray-600">{daySchedule.length} 门课程</p>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {daySchedule.map(item => (
                      <div key={item.id} className={`p-4 rounded-lg border ${getTypeColor(item.type)}`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className="text-xl">{getTypeIcon(item.type)}</span>
                            <div>
                              <h4 className="font-medium text-gray-900">{item.course}</h4>
                              <p className="text-sm text-gray-600">
                                {item.time} · {item.duration}分钟 · {item.location} · {item.students}人
                              </p>
                            </div>
                          </div>
                          <div className="text-sm text-gray-500">
                            {item.duration}分钟
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {(!schedule?.items || schedule.items.length === 0) && (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg">暂无课程安排</div>
          <div className="text-gray-400 text-sm mt-2">请联系教务处查看课程分配</div>
        </div>
      )}
    </div>
  )
}
