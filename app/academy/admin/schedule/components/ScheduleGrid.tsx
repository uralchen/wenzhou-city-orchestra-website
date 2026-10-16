'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Edit, Trash2, Clock, MapPin, User, Plus, Settings } from 'lucide-react'

interface TimetableEntry {
  id: number
  semester: string
  weekDay: number
  period: number
  startTime?: string
  endTime?: string
  courseName: string
  teacherName?: string
  room?: string
  tags?: string
  createdAt: string
}

interface ScheduleGridProps {
  schedules: TimetableEntry[]
  onEdit: (schedule: TimetableEntry) => void
  onDelete: (id: number) => void
  onUpdated?: () => void
  onAddCourse?: (weekDay: number, period: number) => void
  editable?: boolean
}

const weekDays = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日']

// 默认时间配置
const defaultTimeConfig = [
  { period: 1, startTime: '08:00', endTime: '08:45', label: '第1节' },
  { period: 2, startTime: '08:55', endTime: '09:40', label: '第2节' },
  { period: 3, startTime: '10:00', endTime: '10:45', label: '第3节' },
  { period: 4, startTime: '10:55', endTime: '11:40', label: '第4节' },
  { period: 5, startTime: '13:30', endTime: '14:15', label: '第5节' },
  { period: 6, startTime: '14:25', endTime: '15:10', label: '第6节' },
  { period: 7, startTime: '15:30', endTime: '16:15', label: '第7节' },
  { period: 8, startTime: '16:25', endTime: '17:10', label: '第8节' },
  { period: 9, startTime: '18:30', endTime: '20:30', label: '第9节' }
]

export default function ScheduleGrid({ schedules, onEdit, onDelete, onUpdated, onAddCourse, editable = true }: ScheduleGridProps) {
  const [hoveredCell, setHoveredCell] = useState<string | null>(null)
  const [editingTimeId, setEditingTimeId] = useState<number | null>(null)
  const [tempStart, setTempStart] = useState<string>('')
  const [tempEnd, setTempEnd] = useState<string>('')
  const [editingFieldId, setEditingFieldId] = useState<number | null>(null)
  const [tempCourse, setTempCourse] = useState<string>('')
  const [tempTeacher, setTempTeacher] = useState<string>('')
  const [tempRoom, setTempRoom] = useState<string>('')
  const [draggingId, setDraggingId] = useState<number | null>(null)
  const [timeConfig, setTimeConfig] = useState(defaultTimeConfig)
  const [isTimeConfigOpen, setIsTimeConfigOpen] = useState(false)
  const [editingTimeConfig, setEditingTimeConfig] = useState<typeof defaultTimeConfig>([])

  // 构建课表数据
  // 每个单元格允许多条课程：三维数组 [period][day][list]
  const scheduleData: TimetableEntry[][][] = []
  
  // 初始化空表格
  for (let period = 1; period <= timeConfig.length; period++) {
    const row: TimetableEntry[][] = []
    for (let day = 1; day <= 7; day++) {
      const list = schedules.filter(s => s.weekDay === day && s.period === period)
      row.push(list)
    }
    scheduleData.push(row)
  }

  const getTimeLabel = (period: number, schedule?: TimetableEntry | null) => {
    if (schedule?.startTime && schedule?.endTime) {
      return `${schedule.startTime}-${schedule.endTime}`
    }
    const timeSlot = timeConfig.find(t => t.period === period)
    return timeSlot ? `${timeSlot.startTime}-${timeSlot.endTime}` : `${period}节`
  }

  const getCourseTypeColor = (schedule: TimetableEntry | null) => {
    if (!schedule?.tags) {
      return 'bg-gray-100 text-gray-800 border-gray-300'
    }
    
    try {
      // 解析tags JSON字符串
      const tags = typeof schedule.tags === 'string' ? JSON.parse(schedule.tags) : schedule.tags
      if (!Array.isArray(tags) || tags.length === 0) {
        return 'bg-gray-100 text-gray-800 border-gray-300'
      }
      
      // 根据第一个标签确定颜色（优先级从高到低）
      const firstTag = tags[0]
      
      if (firstTag === '专业课/主修') {
        return 'bg-blue-100 text-blue-800 border-blue-300'
      } else if (firstTag === '理论课') {
        return 'bg-purple-100 text-purple-800 border-purple-300'
      } else if (firstTag === '排练/合奏') {
        return 'bg-green-100 text-green-800 border-green-300'
      } else if (firstTag === '选修课') {
        return 'bg-amber-100 text-amber-800 border-amber-300'
      } else if (firstTag === '其他') {
        return 'bg-gray-100 text-gray-800 border-gray-300'
      }
      
      return 'bg-gray-100 text-gray-800 border-gray-300'
    } catch (e) {
      // 如果解析失败，返回默认颜色
      return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  // 打开时间配置对话框
  const openTimeConfig = () => {
    setEditingTimeConfig([...timeConfig])
    setIsTimeConfigOpen(true)
  }

  // 保存时间配置
  const saveTimeConfig = () => {
    setTimeConfig([...editingTimeConfig])
    setIsTimeConfigOpen(false)
  }

  // 添加新的时间段
  const addTimeSlot = () => {
    const newPeriod = Math.max(...editingTimeConfig.map(t => t.period)) + 1
    setEditingTimeConfig([...editingTimeConfig, {
      period: newPeriod,
      startTime: '08:00',
      endTime: '08:45',
      label: `第${newPeriod}节`
    }])
  }

  // 删除时间段
  const removeTimeSlot = (period: number) => {
    setEditingTimeConfig(editingTimeConfig.filter(t => t.period !== period))
  }

  // 更新时间段
  const updateTimeSlot = (period: number, field: 'startTime' | 'endTime' | 'label' | 'period', value: string) => {
    setEditingTimeConfig(editingTimeConfig.map(t => 
      t.period === period ? { ...t, [field]: field === 'period' ? parseInt(value) || period : value } : t
    ))
  }

  return (
    <div className="overflow-x-auto">
      <div className="min-w-full">
        {/* 表头 */}
        <div className="grid grid-cols-8 gap-1 mb-2">
          <div className="p-3 bg-amber-100 text-amber-800 font-medium text-center rounded-lg flex items-center justify-center">
            <div className="flex flex-col items-center">
              <div className="text-sm font-bold">时间/节次</div>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2 text-xs mt-1"
                onClick={openTimeConfig}
                title="编辑时间配置"
              >
                <Settings className="h-3 w-3" />
              </Button>
            </div>
          </div>
          {weekDays.map((day, index) => (
            <div key={index} className="p-3 bg-amber-100 text-amber-800 font-medium text-center rounded-lg">
              {day}
            </div>
          ))}
        </div>

        {/* 课表内容 */}
        {scheduleData.map((row, periodIndex) => {
          const period = periodIndex + 1
          return (
            <div key={period} className="grid grid-cols-8 gap-1 mb-1">
              {/* 时间列 */}
              <div className="p-3 bg-amber-50 text-amber-700 font-medium text-center rounded-lg flex items-center justify-center">
                <div>
                  <div className="text-sm font-bold">{period}节</div>
                  <div className="text-xs text-amber-600">{getTimeLabel(period, (row.find(c => c.length > 0)?.[0]) || null)}</div>
                </div>
              </div>

              {/* 课程列 */}
              {row.map((cellSchedules, dayIndex) => {
                const day = dayIndex + 1
                const cellId = `${day}-${period}`
                const isHovered = hoveredCell === cellId

                return (
                  <div
                    key={day}
                    className={`relative min-h-[80px] rounded-lg border-2 transition-all duration-200 ${
                      cellSchedules && cellSchedules.length > 0
                        ? 'bg-white border-amber-200 hover:border-amber-300 hover:shadow-md'
                        : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                    } ${isHovered ? 'ring-2 ring-amber-400' : ''}`}
                    onMouseEnter={() => setHoveredCell(cellId)}
                    onMouseLeave={() => setHoveredCell(null)}
                    onDragOver={(e) => editable && e.preventDefault()}
                    onDrop={async (e) => {
                      if (!editable) return
                      e.preventDefault()
                      const scheduleId = Number(e.dataTransfer.getData('text/plain'))
                      if (!scheduleId) return
                      try {
                        await fetch(`/api/admin/schedule/${scheduleId}`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ weekDay: day, period })
                        })
                        onUpdated?.()
                      } finally {
                        setDraggingId(null)
                      }
                    }}
                  >
                    {cellSchedules && cellSchedules.length > 0 ? (
                      <div className="p-2 h-full flex flex-col gap-1 overflow-y-auto">
                        {cellSchedules.map((schedule) => (
                          <div key={schedule.id} className="flex-1">
                            <div
                              className={`text-xs font-medium px-2 py-1 rounded mb-1 border ${getCourseTypeColor(schedule)} ${draggingId===schedule.id?'opacity-60':''}`}
                              draggable={editable}
                              onDragStart={(e) => {
                                if (!editable) return
                                setDraggingId(schedule.id)
                                e.dataTransfer.setData('text/plain', String(schedule.id))
                              }}
                            >
                              {editable && editingFieldId === schedule.id ? (
                                <input
                                  value={tempCourse}
                                  onChange={(e) => setTempCourse(e.target.value)}
                                  onKeyDown={async (e) => {
                                    if (e.key === 'Enter') {
                                      await fetch(`/api/admin/schedule/${schedule.id}`, {
                                        method: 'PATCH',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ courseName: tempCourse })
                                      })
                                      setEditingFieldId(null)
                                      onUpdated?.()
                                    }
                                  }}
                                  className="w-full h-7 px-2 text-xs border rounded"
                                  autoFocus
                                />
                              ) : (
                                <button
                                  className="w-full text-left"
                                  onDoubleClick={() => {
                                    if (!editable) return
                                    setEditingFieldId(schedule.id)
                                    setTempCourse(schedule.courseName)
                                    setTempTeacher(schedule.teacherName || '')
                                    setTempRoom(schedule.room || '')
                                  }}
                                  title="双击编辑课程名，支持拖拽移动"
                                >
                                  {schedule.courseName}
                                </button>
                              )}
                            </div>
                            <div className="flex items-center text-xs text-gray-600 mb-1">
                              <User className="h-3 w-3 mr-1" />
                              {editable && editingFieldId === schedule.id ? (
                                <input
                                  value={tempTeacher}
                                  onChange={(e) => setTempTeacher(e.target.value)}
                                  onKeyDown={async (e) => {
                                    if (e.key === 'Enter') {
                                      await fetch(`/api/admin/schedule/${schedule.id}`, {
                                        method: 'PATCH',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ teacherName: tempTeacher })
                                      })
                                      setEditingFieldId(null)
                                      onUpdated?.()
                                    }
                                  }}
                                  className="h-7 px-2 text-xs border rounded w-full"
                                />
                              ) : (
                                <button
                                  className="text-left truncate"
                                onDoubleClick={() => {
                                  if (!editable) return
                                    setEditingFieldId(schedule.id)
                                    setTempCourse(schedule.courseName)
                                    setTempTeacher(schedule.teacherName || '')
                                    setTempRoom(schedule.room || '')
                                  }}
                                  title="双击编辑教师"
                                >
                                  {schedule.teacherName || '设置教师'}
                                </button>
                              )}
                            </div>
                            <div className="flex items-center text-xs text-gray-600 mb-1">
                              <MapPin className="h-3 w-3 mr-1" />
                              {editable && editingFieldId === schedule.id ? (
                                <input
                                  value={tempRoom}
                                  onChange={(e) => setTempRoom(e.target.value)}
                                  onKeyDown={async (e) => {
                                    if (e.key === 'Enter') {
                                      await fetch(`/api/admin/schedule/${schedule.id}`, {
                                        method: 'PATCH',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ room: tempRoom })
                                      })
                                      setEditingFieldId(null)
                                      onUpdated?.()
                                    }
                                  }}
                                  className="h-7 px-2 text-xs border rounded w-full"
                                />
                              ) : (
                                <button
                                  className="text-left truncate"
                                onDoubleClick={() => {
                                  if (!editable) return
                                    setEditingFieldId(schedule.id)
                                    setTempCourse(schedule.courseName)
                                    setTempTeacher(schedule.teacherName || '')
                                    setTempRoom(schedule.room || '')
                                  }}
                                  title="双击编辑教室"
                                >
                                  {schedule.room || '设置教室'}
                                </button>
                              )}
                            </div>
                            <div className="mt-1">
                            {editable && editingTimeId === schedule.id ? (
                                <div className="flex items-center gap-1">
                                  <input
                                    type="time"
                                    value={tempStart}
                                    onChange={(e) => setTempStart(e.target.value)}
                                    className="h-7 px-2 text-xs border rounded"
                                  />
                                  <span className="text-xs text-gray-500">-</span>
                                  <input
                                    type="time"
                                    value={tempEnd}
                                    onChange={(e) => setTempEnd(e.target.value)}
                                    className="h-7 px-2 text-xs border rounded"
                                  />
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 px-2 text-xs"
                                    onClick={async () => {
                                      try {
                                        await fetch(`/api/admin/schedule/${schedule.id}`, {
                                          method: 'PATCH',
                                          headers: { 'Content-Type': 'application/json' },
                                          body: JSON.stringify({ startTime: tempStart, endTime: tempEnd })
                                        })
                                        setEditingTimeId(null)
                                        onUpdated?.()
                                      } catch (e) {
                                        setEditingTimeId(null)
                                      }
                                    }}
                                  >
                                    保存
                                  </Button>
                                </div>
                              ) : (
                                <button
                                  className="flex items-center text-xs text-gray-600 hover:text-amber-700"
                                  onDoubleClick={() => {
                                    if (!editable) return
                                    setEditingTimeId(schedule.id)
                                    setTempStart(schedule.startTime || '')
                                    setTempEnd(schedule.endTime || '')
                                  }}
                                  title="双击编辑时间"
                                >
                                  <Clock className="h-3 w-3 mr-1" />
                                  {(schedule.startTime && schedule.endTime)
                                    ? `${schedule.startTime}-${schedule.endTime}`
                                    : '设置时间'}
                                </button>
                              )}
                            </div>
                          </div>
                        ))}

                        {/* 操作按钮（对最后一条显示，避免拥挤） */}
                        {editable && isHovered && cellSchedules.length > 0 && (
                          <div className="flex gap-1 mt-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 px-2 text-xs"
                              onClick={() => onEdit(cellSchedules[cellSchedules.length-1])}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 px-2 text-xs text-red-600 hover:text-red-700"
                              onClick={() => onDelete(cellSchedules[cellSchedules.length-1].id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        )}

                        {/* 底部半区加号：即使已有课程也可继续添加 */}
                        {editable && onAddCourse && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="absolute left-1/2 -translate-x-1/2 bottom-1 h-6 px-2 text-xs bg-green-50 hover:bg-green-100 border-green-200 hover:border-green-300"
                            onClick={() => onAddCourse(day, period)}
                            title={`在${weekDays[dayIndex]}第${period}节继续添加课程`}
                          >
                            <Plus className="h-4 w-4 text-green-600" />
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className="p-2 h-full flex items-center justify-center relative group">
                        <div className="text-xs text-gray-400">空</div>
                        {editable && isHovered && onAddCourse && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="absolute inset-0 h-full w-full bg-green-50 hover:bg-green-100 border-green-200 hover:border-green-300 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                            onClick={() => onAddCourse(day, period)}
                            title={`在${weekDays[dayIndex]}第${period}节添加课程`}
                          >
                            <Plus className="h-4 w-4 text-green-600" />
                          </Button>
                        )}
                      </div>
                    )}

                    {!editable && (
                      <div className="pointer-events-none absolute inset-0 rounded-lg"></div>
                    )}
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>

      {/* 图例 */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-700 mb-3">课程类型图例</h4>
        <div className="flex flex-wrap gap-2">
          <Badge className="bg-blue-100 text-blue-800 border-blue-300">专业课/主修</Badge>
          <Badge className="bg-purple-100 text-purple-800 border-purple-300">理论课</Badge>
          <Badge className="bg-green-100 text-green-800 border-green-300">排练/合奏</Badge>
          <Badge className="bg-amber-100 text-amber-800 border-amber-300">选修课</Badge>
          <Badge className="bg-gray-100 text-gray-800 border-gray-300">其他</Badge>
        </div>
      </div>

      {/* 时间配置对话框 */}
      <Dialog open={isTimeConfigOpen} onOpenChange={setIsTimeConfigOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>时间配置管理</DialogTitle>
            <DialogDescription>
              编辑课表的时间段配置，可以添加、删除或修改时间段
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">时间段列表</h3>
              <Button onClick={addTimeSlot} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                添加时间段
              </Button>
            </div>
            
            <div className="space-y-3">
              {editingTimeConfig.map((timeSlot, index) => (
                <div key={timeSlot.period} className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className="w-20">
                    <Label>节次</Label>
                    <Input
                      value={timeSlot.period}
                      onChange={(e) => {
                        const newPeriod = parseInt(e.target.value) || timeSlot.period
                        updateTimeSlot(timeSlot.period, 'period', newPeriod.toString())
                      }}
                      type="number"
                      min="1"
                    />
                  </div>
                  
                  <div className="w-32">
                    <Label>标签</Label>
                    <Input
                      value={timeSlot.label}
                      onChange={(e) => updateTimeSlot(timeSlot.period, 'label', e.target.value)}
                      placeholder="如：第1节"
                    />
                  </div>
                  
                  <div className="w-24">
                    <Label>开始时间</Label>
                    <Input
                      type="time"
                      value={timeSlot.startTime}
                      onChange={(e) => updateTimeSlot(timeSlot.period, 'startTime', e.target.value)}
                    />
                  </div>
                  
                  <div className="w-24">
                    <Label>结束时间</Label>
                    <Input
                      type="time"
                      value={timeSlot.endTime}
                      onChange={(e) => updateTimeSlot(timeSlot.period, 'endTime', e.target.value)}
                    />
                  </div>
                  
                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeTimeSlot(timeSlot.period)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTimeConfigOpen(false)}>
              取消
            </Button>
            <Button onClick={saveTimeConfig}>
              保存配置
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
