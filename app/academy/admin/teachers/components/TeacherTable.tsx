"use client"
import { useEffect, useMemo, useState } from 'react'
import TeacherForm from './TeacherForm'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { EmptyState, ErrorState, LoadingState } from '@/components/academy/states'
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  Upload, 
  User, 
  Music, 
  GraduationCap,
  Camera,
  Tag,
  Users
} from 'lucide-react'

type Teacher = {
  id: number
  teacherId: string
  name: string
  title?: string
  department?: string
  instrument?: string
  bio?: string
  photo?: string
  showOnSite: boolean
  tags: string[]
  createdAt: string
  updatedAt: string
}

export default function TeacherTable() {
  const [items, setItems] = useState<Teacher[]>([])
  const [total, setTotal] = useState(0)
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState<null | { mode: 'create' } | { mode: 'edit', teacher: Teacher }>(null)

  const load = async () => {
    setLoading(true)
    setLoadError(null)
    const params = new URLSearchParams({ q, page: String(page), pageSize: String(pageSize) })
    try {
      const res = await fetch(`/api/admin/teachers?${params.toString()}`, { cache: 'no-store' })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        setLoadError(json.error?.message || '教师数据加载失败')
        setItems([])
        setTotal(0)
        return
      }
      const json = await res.json()
      const data = json.success ? json.data : json
      setItems(data.items)
      setTotal(data.total)
    } catch {
      setLoadError('网络异常，无法加载教师数据')
      setItems([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [q, page, pageSize])

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize])

  const onCreate = async (form: FormData | Record<string, any>) => {
    const res = await fetch('/api/admin/teachers', {
      method: form instanceof FormData ? 'POST' : 'POST',
      body: form instanceof FormData ? form : JSON.stringify(form),
      headers: form instanceof FormData ? undefined : { 'Content-Type': 'application/json' }
    })
    if (res.ok) {
      toast.success('添加成功')
      setShowForm(null)
      load()
    } else {
      const json = await res.json().catch(() => ({}))
      toast.error(json.error?.message || json.error || '添加失败')
    }
  }

  const onUpdate = async (id: number, form: FormData | Record<string, any>) => {
    const res = await fetch(`/api/admin/teachers/${id}`, {
      method: 'PATCH',
      body: form instanceof FormData ? form : JSON.stringify(form),
      headers: form instanceof FormData ? undefined : { 'Content-Type': 'application/json' }
    })
    if (res.ok) {
      toast.success('保存成功')
      setShowForm(null)
      load()
    } else {
      const json = await res.json().catch(() => ({}))
      toast.error(json.error?.message || json.error || '保存失败')
    }
  }

  const onDelete = async (id: number) => {
    const reason = window.prompt('请输入删除原因：')
    if (!reason) return
    const res = await fetch(`/api/admin/teachers/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason })
    })
    if (res.ok) {
      toast.success('删除成功')
      load()
    } else {
      const json = await res.json().catch(() => ({}))
      toast.error(json.error?.message || json.error || '删除失败')
    }
  }

  return (
    <div className="space-y-6">
      {/* 搜索和操作栏 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            教师管理
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                value={q}
                onChange={(e) => { setPage(1); setQ(e.target.value) }}
                placeholder="搜索姓名 / 工号 / 乐器"
                className="pl-10"
              />
            </div>
            <Button
              onClick={() => setShowForm({ mode: 'create' })}
              className="bg-navy text-paper hover:bg-navy/90"
            >
              <Plus className="h-4 w-4 mr-2" />
              新增教师
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 教师卡片网格 */}
      {loading ? (
        <Card>
          <CardContent className="p-4">
            <LoadingState label="加载教师数据..." />
          </CardContent>
        </Card>
      ) : loadError ? (
        <Card>
          <CardContent className="p-4">
            <ErrorState message={loadError} onRetry={load} />
          </CardContent>
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="p-4">
            <EmptyState
              title="暂无教师信息"
              description="请添加新教师或调整搜索条件。"
              icon={<User className="h-6 w-6" aria-hidden="true" />}
              action={
                <Button
                  onClick={() => setShowForm({ mode: 'create' })}
                  className="bg-navy text-paper hover:bg-navy/90"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  新增教师
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(teacher => (
            <Card key={teacher.id} className="group hover:shadow-lg transition-all duration-300">
              <CardContent className="p-0">
                {/* 教师头像和基本信息 */}
                <div className="relative">
                  <div className="relative h-48 overflow-hidden bg-paper">
                    <img 
                      src={teacher.photo || `https://placehold.co/400x300/1a2744/ffffff?text=${encodeURIComponent(teacher.name)}`}
                      alt={teacher.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/50 to-transparent"></div>
                    
                    {/* 展示状态切换 */}
                    <div className="absolute top-3 right-3">
                      <Button
                        size="sm"
                        variant={teacher.showOnSite ? "default" : "secondary"}
                        onClick={() => onUpdate(teacher.id, { showOnSite: !teacher.showOnSite })}
                        className={`${teacher.showOnSite ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-500 hover:bg-gray-600'}`}
                      >
                        {teacher.showOnSite ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </Button>
                    </div>

                    {/* 职称标签 */}
                    {teacher.title && (
                      <div className="absolute bottom-3 left-3">
                        <Badge className="bg-blue-600 text-white">
                          <GraduationCap className="h-3 w-3 mr-1" />
                          {teacher.title}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                {/* 教师详细信息 */}
                <div className="p-6">
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{teacher.name}</h3>
                    <div className="flex items-center text-gray-600 mb-2">
                      <User className="h-4 w-4 mr-2" />
                      <span className="text-sm">{teacher.teacherId}</span>
                    </div>
                    {teacher.instrument && (
                      <div className="flex items-center text-gray-600 mb-2">
                        <Music className="h-4 w-4 mr-2" />
                        <span className="text-sm">{teacher.instrument}</span>
                      </div>
                    )}
                    {teacher.department && (
                      <div className="text-sm text-gray-500">{teacher.department}</div>
                    )}
                  </div>

                  {/* 简介 */}
                  {teacher.bio && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 line-clamp-2">{teacher.bio}</p>
                    </div>
                  )}

                  {/* 标签 */}
                  {teacher.tags?.length > 0 && (
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-1">
                        {teacher.tags.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            <Tag className="h-3 w-3 mr-1" />
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 操作按钮 */}
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowForm({ mode: 'edit', teacher })}
                        className="flex items-center gap-1"
                      >
                        <Edit className="h-4 w-4" />
                        编辑
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const fileInput = document.createElement('input')
                          fileInput.type = 'file'
                          fileInput.accept = 'image/*'
                          fileInput.onchange = (e) => {
                            const file = (e.target as HTMLInputElement).files?.[0]
                            if (file) {
                              const formData = new FormData()
                              formData.append('photo', file)
                              onUpdate(teacher.id, formData)
                            }
                          }
                          fileInput.click()
                        }}
                        className="flex items-center gap-1"
                      >
                        <Camera className="h-4 w-4" />
                        换头像
                      </Button>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => onDelete(teacher.id)}
                      className="flex items-center gap-1"
                    >
                      <Trash2 className="h-4 w-4" />
                      删除
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 分页 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              共 {total} 条 · 第 {page}/{totalPages} 页
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
              >
                上一页
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              >
                下一页
              </Button>
              <select
                value={pageSize}
                onChange={e => { setPage(1); setPageSize(parseInt(e.target.value)) }}
                className="ml-2 rounded border px-2 py-1 text-sm"
              >
                {[10, 20, 50].map(s => (
                  <option key={s} value={s}>{s}/页</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 教师表单弹窗 */}
      {showForm && (
        <TeacherForm
          mode={showForm.mode}
          teacher={showForm.mode === 'edit' ? showForm.teacher : undefined}
          onClose={() => setShowForm(null)}
          onCreate={onCreate}
          onUpdate={onUpdate}
        />
      )}
    </div>
  )
}


