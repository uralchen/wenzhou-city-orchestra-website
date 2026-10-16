"use client"
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { 
  X, 
  User, 
  GraduationCap, 
  Music, 
  Building, 
  FileText, 
  Camera, 
  Tag,
  Eye,
  EyeOff,
  Save,
  Upload
} from 'lucide-react'

type Props = {
  mode: 'create' | 'edit'
  teacher?: any
  onClose: () => void
  onCreate: (form: FormData | Record<string, any>) => Promise<void>
  onUpdate: (id: number, form: FormData | Record<string, any>) => Promise<void>
}

const allTags = ["专业课老师","理论课老师","乐团老师","班主任","合唱老师"]

export default function TeacherForm({ mode, teacher, onClose, onCreate, onUpdate }: Props) {
  const [preview, setPreview] = useState<string | null>(teacher?.photo || null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => setPreview(teacher?.photo || null), [teacher])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    const form = new FormData(e.currentTarget)
    const tagValues = Array.from(form.getAll('tags')) as string[]
    form.delete('tags')
    tagValues.forEach(t => form.append('tags', t))
    try {
      if (mode === 'create') await onCreate(form)
      else if (teacher) await onUpdate(teacher.id, form)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal>
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <Card className="shadow-2xl">
          <CardHeader className="border-b border-border bg-navy text-paper">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-paper">
                <User className="h-5 w-5" />
                {mode === 'create' ? '新增教师' : '编辑教师'}
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-paper hover:bg-paper/10"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 基本信息 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="teacherId" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    工号
                  </Label>
                  <Input
                    id="teacherId"
                    name="teacherId"
                    defaultValue={teacher?.teacherId}
                    required
                    placeholder="请输入工号"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    姓名
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    defaultValue={teacher?.name}
                    required
                    placeholder="请输入姓名"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="title" className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    职称
                  </Label>
                  <Input
                    id="title"
                    name="title"
                    defaultValue={teacher?.title || ''}
                    placeholder="请输入职称"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="department" className="flex items-center gap-2">
                    <Building className="h-4 w-4" />
                    所属系
                  </Label>
                  <Input
                    id="department"
                    name="department"
                    defaultValue={teacher?.department || ''}
                    placeholder="请输入所属系"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="instrument" className="flex items-center gap-2">
                    <Music className="h-4 w-4" />
                    主教学科（乐器）
                  </Label>
                  <Input
                    id="instrument"
                    name="instrument"
                    defaultValue={teacher?.instrument || ''}
                    placeholder="请输入主教学科"
                  />
                </div>
              </div>

              {/* 头像上传 */}
              <div className="space-y-4">
                <Label className="flex items-center gap-2">
                  <Camera className="h-4 w-4" />
                  头像上传
                </Label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Input
                      name="photo"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) setPreview(URL.createObjectURL(file))
                      }}
                      className="cursor-pointer"
                    />
                  </div>
                  {preview && (
                    <div className="relative">
                      <img 
                        src={preview} 
                        className="h-20 w-20 rounded-lg object-cover border-2 border-gray-200" 
                        alt="头像预览" 
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                        onClick={() => setPreview(null)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* 简介 */}
              <div className="space-y-2">
                <Label htmlFor="bio" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  个人简介
                </Label>
                <textarea
                  id="bio"
                  name="bio"
                  defaultValue={teacher?.bio || ''}
                  rows={4}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="请输入个人简介"
                />
              </div>

              {/* 展示设置 */}
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  {teacher?.showOnSite ? <Eye className="h-4 w-4 text-green-600" /> : <EyeOff className="h-4 w-4 text-gray-400" />}
                  <Label htmlFor="showOnSite" className="text-sm font-medium">
                    在官网展示
                  </Label>
                </div>
                <input
                  id="showOnSite"
                  type="checkbox"
                  name="showOnSite"
                  defaultChecked={teacher?.showOnSite ?? true}
                  className="rounded border-gray-300"
                />
              </div>

              {/* 标签选择 */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  标签选择
                </Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {allTags.map(tag => (
                    <label key={tag} className="flex items-center gap-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        name="tags"
                        value={tag}
                        defaultChecked={teacher?.tags?.includes(tag)}
                        className="rounded border-gray-300"
                      />
                      <Badge variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    </label>
                  ))}
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="flex items-center justify-end gap-3 pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={submitting}
                >
                  取消
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-navy text-paper hover:bg-navy/90"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      提交中...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      保存
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


