"use client"

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { EmptyState, LoadingState } from '@/components/academy/states'
import { Users } from 'lucide-react'

interface Teacher {
  id: number
  teacherId: string
  name: string
  title?: string
  department?: string
  instrument?: string
  bio?: string
  photo?: string
  tags?: string
}

type SectionKey =
  | "homepage" | "homepage.announcements" | "homepage.recentConcerts"
  | "navbar"
  | "about" | "about.roles"
  | "concerts.currentSeason" | "concerts.past"
  | "partners" | "media" | "contact" | "seo" | "academy" | "studentPortal"
  | "staff" | "members"
  | "recycleBin" | "history"

export default function Preview({ value, sectionKey }: { value: any; sectionKey?: SectionKey }) {
  const { data: session } = useSession()
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  // 获取教师列表 - 仅在学院页时获取
  useEffect(() => {
    if (sectionKey !== "academy") {
      setTeachers([])
      return
    }

    const fetchTeachers = async () => {
      try {
        setLoading(true)
        const res = await fetch('/api/admin/teachers?pageSize=10')
        if (res.ok) {
          const json = await res.json()
          const data = json.success ? json.data : json
          // API 返回格式为 { items: [], total: number }
          const teachersList = data.items || []
          // 将 tags 数组转换回字符串格式（如果存在）
          const formattedTeachers = teachersList.map((t: any) => ({
            ...t,
            tags: Array.isArray(t.tags) ? t.tags.join(',') : (t.tags || '')
          }))
          setTeachers(formattedTeachers)
        }
      } catch (error) {
        console.error('Failed to fetch teachers:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchTeachers()
  }, [sectionKey])

  const handleLearnMore = (teacher: Teacher) => {
    setSelectedTeacher(teacher)
    setIsDialogOpen(true)
  }

  return (
    <div className="space-y-4">
      {value?.heroVideo && (
        <div>
          <p className="text-sm text-slate-500 mb-2">视频预览</p>
          <video className="w-full rounded-lg" src={value.heroVideo} controls muted playsInline />
        </div>
      )}
      {value?.coverImage && (
        <div>
          <p className="text-sm text-slate-500 mb-2">封面图预览</p>
          <img className="w-full rounded-lg" src={value.coverImage} alt="cover" />
        </div>
      )}
      {value?.poster && (
        <div>
          <p className="text-sm text-slate-500 mb-2">海报预览</p>
          <img className="w-full rounded-lg" src={value.poster} alt="poster" />
        </div>
      )}
      {value?.loginBg && (
        <div>
          <p className="text-sm text-slate-500 mb-2">登录背景预览</p>
          <img className="w-full rounded-lg" src={value.loginBg} alt="login bg" />
        </div>
      )}
      {value?.welcomeTitle && (
        <div>
          <p className="text-sm text-slate-500 mb-2">标题预览</p>
          <div className="p-3 bg-slate-50 rounded-lg border">{value.welcomeTitle}</div>
        </div>
      )}
      {value?.introText && (
        <div>
          <p className="text-sm text-slate-500 mb-2">文本预览</p>
          <div className="p-3 bg-slate-50 rounded-lg border whitespace-pre-wrap">{value.introText}</div>
        </div>
      )}
      {value?.loginHint && (
        <div>
          <p className="text-sm text-slate-500 mb-2">登录提示</p>
          <div className="p-3 bg-slate-50 rounded-lg border">{value.loginHint}</div>
        </div>
      )}

      {/* 教师预览 - 仅在学院页显示 */}
      {sectionKey === "academy" && (
        <div>
          <p className="text-sm text-slate-500 mb-2">教师团队预览</p>
          {loading ? (
            <LoadingState label="加载教师预览..." variant="block" className="py-6" />
          ) : teachers.length > 0 ? (
            <div className="space-y-3">
              {teachers.slice(0, 3).map((teacher) => (
                <div key={teacher.id} className="border rounded-lg p-3 bg-white hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                      <img 
                        src={teacher.photo || `https://placehold.co/64x64/6366f1/ffffff?text=${encodeURIComponent(teacher.name.charAt(0))}`}
                        alt={teacher.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 truncate">{teacher.name}</h4>
                      <p className="text-sm text-gray-600 truncate">{teacher.title || '教师'}</p>
                      {teacher.instrument && (
                        <p className="text-xs text-gray-500 truncate">{teacher.instrument}</p>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleLearnMore(teacher)}
                      className="flex-shrink-0"
                    >
                      了解更多
                    </Button>
                  </div>
                </div>
              ))}
              {teachers.length > 3 && (
                <p className="text-xs text-gray-500 text-center">还有 {teachers.length - 3} 位教师...</p>
              )}
            </div>
          ) : (
            <EmptyState
              compact
              title="暂无教师信息"
              description="请先在教师管理中添加并开启官网展示。"
              icon={<Users className="h-6 w-6" aria-hidden="true" />}
            />
          )}
        </div>
      )}

      {/* 教师详情对话框 */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>教师个人介绍</DialogTitle>
            <DialogDescription>
              查看教师详细信息和当前登录用户信息
            </DialogDescription>
          </DialogHeader>
          
          {selectedTeacher && (
            <div className="space-y-6">
              {/* 教师信息 */}
              <div className="rounded-md border border-border bg-paper p-4">
                <div className="flex items-start gap-4">
                  <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                    <img 
                      src={selectedTeacher.photo || `https://placehold.co/96x96/6366f1/ffffff?text=${encodeURIComponent(selectedTeacher.name.charAt(0))}`}
                      alt={selectedTeacher.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedTeacher.name}</h3>
                    <div className="space-y-1">
                      {selectedTeacher.title && (
                        <p className="text-gray-700">
                          <span className="font-medium">职位：</span>{selectedTeacher.title}
                        </p>
                      )}
                      {selectedTeacher.department && (
                        <p className="text-gray-700">
                          <span className="font-medium">部门：</span>{selectedTeacher.department}
                        </p>
                      )}
                      {selectedTeacher.instrument && (
                        <p className="text-gray-700">
                          <span className="font-medium">专业：</span>{selectedTeacher.instrument}
                        </p>
                      )}
                      {selectedTeacher.teacherId && (
                        <p className="text-gray-700">
                          <span className="font-medium">工号：</span>{selectedTeacher.teacherId}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {selectedTeacher.bio && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-gray-700 leading-relaxed">{selectedTeacher.bio}</p>
                  </div>
                )}
                {selectedTeacher.tags && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {selectedTeacher.tags.split(',').map((tag: string, index: number) => (
                      <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* 当前登录用户信息 */}
              {session?.user && (
                <div className="rounded-md border border-border bg-paper p-4">
                  <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <span>👤</span>
                    当前登录用户信息
                  </h4>
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">姓名</p>
                        <p className="font-medium text-gray-900">{session.user.name || '未设置'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">角色</p>
                        <p className="font-medium text-gray-900">
                          {session.user.role === 'admin' ? '管理员' :
                           session.user.role === 'academic_office' ? '教务处' :
                           session.user.role === 'academic_assistant' ? '教务助理' :
                           session.user.role === 'dean' ? '院长' :
                           session.user.role === 'devops' ? '运维' :
                           session.user.role || '未知'}
                        </p>
                      </div>
                      {session.user.email && (
                        <div>
                          <p className="text-sm text-gray-600">邮箱</p>
                          <p className="font-medium text-gray-900">{session.user.email}</p>
                        </div>
                      )}
                      {session.user.id && (
                        <div>
                          <p className="text-sm text-gray-600">用户ID</p>
                          <p className="font-medium text-gray-900">{session.user.id}</p>
                        </div>
                      )}
                    </div>
                    {session.user.permissions && Array.isArray(session.user.permissions) && session.user.permissions.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-sm text-gray-600 mb-2">权限</p>
                        <div className="flex flex-wrap gap-2">
                          {(session.user.permissions as string[]).map((permission: string, index: number) => (
                            <span key={index} className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                              {permission}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

 