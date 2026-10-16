'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Upload, Download, Plus, Edit, Trash2, Calendar, Clock, Users, FileText } from 'lucide-react'
import { toast } from 'react-hot-toast'
import ScheduleGrid from './components/ScheduleGrid'
import { ErrorState, LoadingState } from '@/components/academy/states'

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

interface UploadReport {
  success: number
  failed: number
  manualReview: string[]
  filename: string
}

export default function ScheduleManagementPage() {
  const { data: session } = useSession()
  const router = useRouter()
  
  const [schedules, setSchedules] = useState<TimetableEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [selectedSemester, setSelectedSemester] = useState('2025-2026')
  const [uploadReport, setUploadReport] = useState<UploadReport | null>(null)
  const [editingSchedule, setEditingSchedule] = useState<TimetableEntry | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [scheduleStatus, setScheduleStatus] = useState<any>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [editable, setEditable] = useState(true)
  const [formData, setFormData] = useState({
    weekDay: 1,
    period: 1,
    periodSpan: 1,
    courseName: '',
    teacherName: '',
    room: '',
    startTime: '',
    endTime: '',
    tags: [] as string[]
  })

  // 检查权限
  useEffect(() => {
    if (session?.user) {
      const role = session.user.role
      const permissions = session.user.permissions || []
      
      if (!['admin', 'academic_office', 'dean', 'devops'].includes(role) && 
          !permissions.includes('courses:modify')) {
        router.push('/academy/login')
        return
      }
    }
  }, [session, router])

  // 加载课表数据
  const loadSchedules = async () => {
    try {
      setLoading(true)
      setLoadError(null)
      const response = await fetch(`/api/admin/schedule?semester=${selectedSemester}`)
      if (response.ok) {
        const json = await response.json()
        const data = json.success ? json.data : json
        setSchedules(data.schedules || [])
      } else {
        const json = await response.json().catch(() => ({}))
        const message = json.error?.message || '课表数据加载失败'
        setLoadError(message)
        setSchedules([])
        toast.error(message)
      }
    } catch (error) {
      console.error('Load schedules error:', error)
      setLoadError('网络异常，无法加载课表数据')
      setSchedules([])
      toast.error('加载课表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSchedules()
    loadScheduleStatus()
  }, [selectedSemester])

  // 加载课表状态
  const loadScheduleStatus = async () => {
    try {
      const response = await fetch(`/api/admin/schedule/manage?semester=${selectedSemester}`)
      if (response.ok) {
        const json = await response.json()
        const data = json.success ? json.data : json
        setScheduleStatus(data)
      }
    } catch (error) {
      console.error('Load schedule status error:', error)
    }
  }

  // 文件上传处理
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('semester', selectedSemester)

      const response = await fetch('/api/admin/schedule/upload', {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        const json = await response.json()
        const data = json.success ? json.data : json
        setUploadReport(data.report)
        toast.success(`上传成功！成功解析 ${data.report.success} 条记录`)
        loadSchedules() // 重新加载数据
      } else {
        const json = await response.json()
        toast.error(json.error?.message || json.error || '上传失败')
      }
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('上传失败')
    } finally {
      setUploading(false)
    }
  }

  // 导出课表
  const handleExport = async () => {
    try {
      const response = await fetch('/api/admin/schedule/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ semester: selectedSemester })
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `课表_${selectedSemester}.xlsx`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        toast.success('导出成功')
      } else {
        toast.error('导出失败')
      }
    } catch (error) {
      console.error('Export error:', error)
      toast.error('导出失败')
    }
  }

  // 保存课表
  const handleSaveSchedule = async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/admin/schedule/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          semester: selectedSemester,
          action: 'save'
        })
      })

      if (response.ok) {
        const json = await response.json()
        const data = json.success ? json.data : json
        toast.success(`课表保存成功！版本 v${data.version}`)
        loadScheduleStatus()
      } else {
        const json = await response.json()
        toast.error(json.error?.message || json.error || '保存失败')
      }
    } catch (error) {
      console.error('Save error:', error)
      toast.error('保存失败')
    } finally {
      setIsSaving(false)
    }
  }

  // 发布课表（生成个人课表）
  const handlePublishSchedule = async () => {
    setIsPublishing(true)
    try {
      const response = await fetch('/api/admin/schedule/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          semester: selectedSemester,
          action: 'publish'
        })
      })

      if (response.ok) {
        const json = await response.json()
        const data = json.success ? json.data : json
        toast.success(`课表发布成功！版本 v${data.version}，已为 ${data.personalScheduleCount} 名学生生成个人课表`)
        loadScheduleStatus()
      } else {
        const json = await response.json()
        toast.error(json.error?.message || json.error || '发布失败')
      }
    } catch (error) {
      console.error('Publish error:', error)
      toast.error('发布失败')
    } finally {
      setIsPublishing(false)
    }
  }

  // 导出PDF
  const handleExportPDF = async () => {
    try {
      const response = await fetch('/api/admin/schedule/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ semester: selectedSemester })
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `课表_${selectedSemester}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        toast.success('PDF导出成功')
      } else {
        const json = await response.json()
        toast.error(json.error?.message || json.error || '导出失败')
      }
    } catch (error) {
      console.error('Export PDF error:', error)
      toast.error('导出失败')
    }
  }

  // 编辑课表条目
  const handleEditSchedule = (schedule: TimetableEntry) => {
    setEditingSchedule(schedule)
    setIsEditDialogOpen(true)
  }

  // 保存编辑（冲突可确认后继续）
  const handleSaveEdit = async (updatedData: Partial<TimetableEntry>) => {
    if (!editingSchedule) return

    try {
      const response = await fetch(`/api/admin/schedule/${editingSchedule.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      })
      const json = await response.json().catch(() => ({}))
      const data = json.success ? json.data : json

      if (response.ok && data?.needsConfirmation) {
        const lines = (data.conflicts || [])
          .map((c: { message: string }) => `• ${c.message}`)
          .join('\n')
        const ok = confirm(
          `${data.message || '发现时间冲突'}\n\n${lines}\n\n仍要保存这次修改吗？`
        )
        if (!ok) return
        const forced = await fetch(`/api/admin/schedule/${editingSchedule.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...updatedData, force: true }),
        })
        if (!forced.ok) {
          const fj = await forced.json().catch(() => ({}))
          toast.error(fj.error?.message || '更新失败')
          return
        }
        toast.success('已确认并更新')
      } else if (response.ok) {
        toast.success(data?.message || '更新成功')
      } else {
        toast.error(json.error?.message || json.error || '更新失败')
        return
      }
      setIsEditDialogOpen(false)
      setEditingSchedule(null)
      loadSchedules()
    } catch (error) {
      console.error('Update error:', error)
      toast.error('更新失败')
    }
  }

  // 删除课表条目
  const handleDeleteSchedule = async (id: number) => {
    if (!confirm('确定要删除这条课表记录吗？')) return

    try {
      const response = await fetch(`/api/admin/schedule/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast.success('删除成功')
        loadSchedules()
      } else {
        const json = await response.json()
        toast.error(json.error?.message || json.error || '删除失败')
      }
    } catch (error) {
      console.error('Delete error:', error)
      toast.error('删除失败')
    }
  }

  // 添加新课程（先检测冲突，确认后 force 保存）
  const handleAddCourse = async (courseData: Partial<TimetableEntry>) => {
    try {
      const payload = {
        ...courseData,
        semester: selectedSemester,
        tags: courseData.tags || [],
      }
      const response = await fetch('/api/admin/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await response.json().catch(() => ({}))
      const data = json.success ? json.data : json

      if (response.ok && data?.needsConfirmation) {
        const lines = (data.conflicts || [])
          .map((c: { message: string }) => `• ${c.message}`)
          .join('\n')
        const ok = confirm(
          `${data.message || '发现时间冲突'}\n\n${lines}\n\n仍要保存吗？保存后相关课表将更新。`
        )
        if (!ok) return
        const forced = await fetch('/api/admin/schedule', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, force: true }),
        })
        if (!forced.ok) {
          const fj = await forced.json().catch(() => ({}))
          toast.error(fj.error?.message || '添加失败')
          return
        }
      } else if (!response.ok) {
        toast.error(json.error?.message || json.error || '添加失败')
        return
      }

      if ((formData as any).periodSpan === 2) {
        await fetch('/api/admin/schedule', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            period: (courseData.period || 1) + 1,
            force: true,
          }),
        })
      }
      toast.success(data?.message || '课程添加成功')
      setIsAddDialogOpen(false)
      loadSchedules()
    } catch (error) {
      console.error('Add course error:', error)
      toast.error('添加失败')
    }
  }

  if (loading && schedules.length === 0 && !loadError) {
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <p className="eyebrow">Administration / Schedule</p>
            <h1 className="section-title mt-2 font-serif">课表管理中心</h1>
            <p className="mt-2 text-sm text-muted">管理学期课表，上传、编辑、发布课程安排</p>
          </div>
          <Card>
            <CardContent className="p-6">
              <LoadingState label="加载课表数据..." />
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* 页面标题 */}
        <div className="mb-8">
          <p className="eyebrow">Administration / Schedule</p>
          <h1 className="section-title mt-2 font-serif">课表管理中心</h1>
          <p className="mt-2 text-sm text-muted">管理学期课表，上传、编辑、发布课程安排</p>
        </div>

        {/* 工具栏 */}
        <div className="mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Label htmlFor="semester">学期：</Label>
                  <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2025-spring">2025春季</SelectItem>
                      <SelectItem value="2025-fall">2025秋季</SelectItem>
                      <SelectItem value="2024-fall">2024秋季</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Label htmlFor="upload" className="cursor-pointer">
                    <Upload className="h-4 w-4 mr-1" />
                    上传课表
                  </Label>
                  <Input
                    id="upload"
                    type="file"
                    accept=".xlsx,.xls,.docx"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Button 
                    onClick={handleExportPDF}
                    variant="outline"
                    size="sm"
                    disabled={loading || schedules.length === 0}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    导出PDF
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Button 
                    onClick={handleSaveSchedule}
                    variant="outline"
                    size="sm"
                    disabled={loading || schedules.length === 0 || isSaving}
                  >
                    {isSaving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900 mr-1"></div>
                        保存中...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-1" />
                        保存课表
                      </>
                    )}
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Button 
                    onClick={handlePublishSchedule}
                    size="sm"
                    disabled={loading || schedules.length === 0 || isPublishing}
                  >
                    {isPublishing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-1"></div>
                        发布中...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-1" />
                        发布课表
                      </>
                    )}
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Button 
                    onClick={() => setEditable((v) => !v)}
                    variant={editable ? 'outline' : 'default'}
                    size="sm"
                  >
                    {editable ? '锁定课表' : '进入编辑'}
                  </Button>
                </div>

                <Button onClick={handleExport} variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  导出Excel
                </Button>

                <Button onClick={handlePublishSchedule} className="bg-amber-600 hover:bg-amber-700">
                  <Calendar className="h-4 w-4 mr-2" />
                  发布课表
                </Button>

                <Button onClick={() => setIsAddDialogOpen(true)} className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-2" />
                  添加课程
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 上传报告 */}
        {uploadReport && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-green-700">上传报告</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{uploadReport.success}</div>
                  <div className="text-sm text-gray-600">成功解析</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{uploadReport.failed}</div>
                  <div className="text-sm text-gray-600">解析失败</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-amber-600">{uploadReport.manualReview.length}</div>
                  <div className="text-sm text-gray-600">需人工核验</div>
                </div>
              </div>
              {uploadReport.manualReview.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-medium text-amber-700 mb-2">需要人工核验的项目：</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {uploadReport.manualReview.map((item, index) => (
                      <li key={index}>• {item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* 课表状态信息 */}
        {scheduleStatus && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">课表状态</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{scheduleStatus.current.count}</div>
                  <div className="text-sm text-blue-700">当前课程数</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{scheduleStatus.snapshots.length}</div>
                  <div className="text-sm text-green-700">保存版本数</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{scheduleStatus.official.length}</div>
                  <div className="text-sm text-purple-700">发布版本数</div>
                </div>
              </div>
              
              {scheduleStatus.official.length > 0 && (
                <div className="mt-4 p-3 bg-green-100 rounded-lg">
                  <div className="text-sm text-green-800">
                    <strong>最新发布版本：</strong> v{scheduleStatus.official[0].version} 
                    ({scheduleStatus.official[0].publishedBy} 于 {new Date(scheduleStatus.official[0].publishedAt).toLocaleString('zh-CN')})
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* 课表网格 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {selectedSemester} 学期课表
            </CardTitle>
            <CardDescription>
              点击单元格编辑课程信息，拖拽调整时间安排
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadError ? (
              <ErrorState message={loadError} onRetry={loadSchedules} />
            ) : (
              <>
                {schedules.length === 0 && (
                  <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    本学期暂无课程，可上传课表文件或在下方网格中点击单元格添加。
                  </div>
                )}
                <ScheduleGrid
              schedules={schedules}
              onEdit={handleEditSchedule}
              onDelete={handleDeleteSchedule}
              onUpdated={loadSchedules}
              onAddCourse={(weekDay, period) => {
                // 设置表单默认值并打开添加对话框
                setFormData({
                  weekDay,
                  period,
                  periodSpan: 1,
                  courseName: '',
                  teacherName: '',
                  room: '',
                  startTime: '',
                  endTime: '',
                  tags: []
                })
                setIsAddDialogOpen(true)
              }}
              editable={editable}
            />
              </>
            )}
          </CardContent>
        </Card>

        {/* 编辑对话框 */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader className="pb-4">
              <DialogTitle className="text-lg">编辑课表条目</DialogTitle>
              <DialogDescription className="text-sm">
                修改课程信息
              </DialogDescription>
            </DialogHeader>
            {editingSchedule && (
              <EditScheduleForm
                schedule={editingSchedule}
                onSave={handleSaveEdit}
                onCancel={() => setIsEditDialogOpen(false)}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* 添加课程对话框 */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader className="pb-4">
              <DialogTitle className="text-lg">添加新课程</DialogTitle>
              <DialogDescription className="text-sm">
                为 {selectedSemester} 学期添加新的课程安排
              </DialogDescription>
            </DialogHeader>
            <AddCourseForm
              formData={formData}
              setFormData={setFormData}
              onSave={handleAddCourse}
              onCancel={() => setIsAddDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}

// 添加课程表单组件
function AddCourseForm({ 
  formData,
  setFormData,
  onSave, 
  onCancel 
}: { 
  formData: {
    weekDay: number
    period: number
    periodSpan: number
    courseName: string
    teacherName: string
    room: string
    startTime: string
    endTime: string
    tags: string[]
  }
  setFormData: (data: any) => void
  onSave: (data: Partial<TimetableEntry>) => void
  onCancel: () => void 
}) {

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      ...formData,
      tags: formData.tags.length > 0 ? formData.tags.join('、') : undefined
    })
  }

  const availableTags = [
    '专业课/主修',
    '理论课',
    '排练/合奏',
    '选修课',
    '其他'
  ]

  const handleTagToggle = (tag: string) => {
    const newTags = formData.tags.includes(tag)
      ? formData.tags.filter(t => t !== tag)
      : [...formData.tags, tag]
    setFormData({ ...formData, tags: newTags })
  }

  // 根据首个标签返回输入框颜色样式
  const primaryTag = formData.tags[0]
  const tagColorClasses: Record<string, string> = {
    '专业课/主修': 'border-blue-400 focus-visible:ring-blue-400',
    '理论课': 'border-purple-400 focus-visible:ring-purple-400',
    '排练/合奏': 'border-green-400 focus-visible:ring-green-400',
    '选修课': 'border-amber-400 focus-visible:ring-amber-400',
    '其他': 'border-gray-400 focus-visible:ring-gray-400'
  }
  const courseInputClasses = primaryTag ? `${tagColorClasses[primaryTag] || ''}` : ''

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="weekDay" className="text-sm font-medium">星期</Label>
          <Select value={formData.weekDay.toString()} onValueChange={(value) => setFormData({ ...formData, weekDay: parseInt(value) })}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">星期一</SelectItem>
              <SelectItem value="2">星期二</SelectItem>
              <SelectItem value="3">星期三</SelectItem>
              <SelectItem value="4">星期四</SelectItem>
              <SelectItem value="5">星期五</SelectItem>
              <SelectItem value="6">星期六</SelectItem>
              <SelectItem value="7">星期日</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="period" className="text-sm font-medium">节次</Label>
          <Select value={formData.period.toString()} onValueChange={(value) => setFormData({ ...formData, period: parseInt(value) })}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 9 }, (_, i) => {
                const period = i + 1
                const timeLabels = {
                  1: '08:00-08:45',
                  2: '08:55-09:40', 
                  3: '10:00-10:45',
                  4: '10:55-11:40',
                  5: '13:30-14:15',
                  6: '14:25-15:10',
                  7: '15:30-16:15',
                  8: '16:25-17:10',
                  9: '18:30-20:30'
                }
                return (
                  <SelectItem key={period} value={period.toString()}>
                    第{period}节 ({timeLabels[period as keyof typeof timeLabels]})
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Label htmlFor="periodSpan" className="text-sm font-medium">时长</Label>
          <Select value={formData.periodSpan.toString()} onValueChange={(value) => setFormData({ ...formData, periodSpan: parseInt(value) })}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1节</SelectItem>
              <SelectItem value="2">连续2节</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="courseName" className="text-sm font-medium">课程名称 *</Label>
        <Input
          id="courseName"
          value={formData.courseName}
          onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
          required
          className={`h-9 ${courseInputClasses}`}
          placeholder="请输入课程名称"
        />
        {formData.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {formData.tags.map((tag) => (
              <span
                key={tag}
                className={`px-2 py-0.5 text-xs rounded-full border ${
                  tag === '专业课/主修' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                  tag === '理论课' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                  tag === '排练/合奏' ? 'bg-green-50 text-green-700 border-green-200' :
                  tag === '选修课' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                  'bg-gray-50 text-gray-700 border-gray-200'
                }`}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="teacherName" className="text-sm font-medium">教师姓名</Label>
          <Input
            id="teacherName"
            value={formData.teacherName}
            onChange={(e) => setFormData({ ...formData, teacherName: e.target.value })}
            className="h-9"
            placeholder="教师姓名"
          />
        </div>
        <div>
          <Label htmlFor="room" className="text-sm font-medium">教室</Label>
          <Input
            id="room"
            value={formData.room}
            onChange={(e) => setFormData({ ...formData, room: e.target.value })}
            className="h-9"
            placeholder="教室号"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="startTime" className="text-sm font-medium">开始时间</Label>
          <Input
            id="startTime"
            type="time"
            value={formData.startTime}
            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
            className="h-9"
          />
        </div>
        <div>
          <Label htmlFor="endTime" className="text-sm font-medium">结束时间</Label>
          <Input
            id="endTime"
            type="time"
            value={formData.endTime}
            onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            className="h-9"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">课程类型标签</Label>
        <div className="flex flex-wrap gap-2">
          {availableTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleTagToggle(tag)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                formData.tags.includes(tag)
                  ? 'bg-blue-500 text-white shadow-md hover:bg-blue-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
        {formData.tags.length > 0 && (
          <div className="mt-2 text-xs text-gray-600 flex items-center gap-1">
            <span className="font-medium">已选择:</span>
            <span className="text-blue-600">{formData.tags.join('、')}</span>
          </div>
        )}
      </div>

      <DialogFooter className="pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} className="h-9">
          取消
        </Button>
        <Button type="submit" className="h-9">添加课程</Button>
      </DialogFooter>
    </form>
  )
}

// 编辑表单组件
function EditScheduleForm({ 
  schedule, 
  onSave, 
  onCancel 
}: { 
  schedule: TimetableEntry
  onSave: (data: Partial<TimetableEntry>) => void
  onCancel: () => void 
}) {
  const [formData, setFormData] = useState({
    courseName: schedule.courseName,
    teacherName: schedule.teacherName || '',
    room: schedule.room || '',
    startTime: schedule.startTime || '',
    endTime: schedule.endTime || ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <Label htmlFor="courseName" className="text-sm font-medium">课程名称 *</Label>
        <Input
          id="courseName"
          value={formData.courseName}
          onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
          required
          className="h-9"
          placeholder="请输入课程名称"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="teacherName" className="text-sm font-medium">教师姓名</Label>
          <Input
            id="teacherName"
            value={formData.teacherName}
            onChange={(e) => setFormData({ ...formData, teacherName: e.target.value })}
            className="h-9"
            placeholder="教师姓名"
          />
        </div>
        <div>
          <Label htmlFor="room" className="text-sm font-medium">教室</Label>
          <Input
            id="room"
            value={formData.room}
            onChange={(e) => setFormData({ ...formData, room: e.target.value })}
            className="h-9"
            placeholder="教室号"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="startTime" className="text-sm font-medium">开始时间</Label>
          <Input
            id="startTime"
            type="time"
            value={formData.startTime}
            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
            className="h-9"
          />
        </div>
        <div>
          <Label htmlFor="endTime" className="text-sm font-medium">结束时间</Label>
          <Input
            id="endTime"
            type="time"
            value={formData.endTime}
            onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            className="h-9"
          />
        </div>
      </div>

      <DialogFooter className="pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} className="h-9">
          取消
        </Button>
        <Button type="submit" className="h-9">保存</Button>
      </DialogFooter>
    </form>
  )
}
