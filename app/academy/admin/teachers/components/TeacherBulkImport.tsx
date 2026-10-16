'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Upload, Download, Users, CheckCircle, AlertCircle, X } from 'lucide-react'

interface TeacherImportData {
  name: string
  teacherId: string
  title: string
  department: string
  instrument: string
  bio: string
  email?: string
  phone?: string
  roles: string[]
  courses: string[]
  tags: string[]
}

interface ImportResult {
  success: boolean
  message: string
  teacherId?: string
  errors?: string[]
}

export default function TeacherBulkImport() {
  const [importMode, setImportMode] = useState<'template' | 'manual'>('template')
  const [templateText, setTemplateText] = useState('')
  const [manualTeachers, setManualTeachers] = useState<TeacherImportData[]>([])
  const [importResults, setImportResults] = useState<ImportResult[]>([])
  const [isImporting, setIsImporting] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  // 模板示例
  const templateExample = `姓名：张三
工号：T001
职位：讲师
部门：管弦系
乐器：小提琴
简介：专业小提琴演奏家，具有丰富的教学经验
邮箱：zhangsan@example.com
电话：13800138001
角色：teacher,academic_assistant
课程：小提琴主修,室内乐,乐团排练
标签：专业课老师,乐团老师

姓名：李四
工号：T002
职位：副教授
部门：键盘系
乐器：钢琴
简介：钢琴演奏硕士，擅长古典音乐教学
邮箱：lisi@example.com
电话：13800138002
角色：teacher,dean
课程：钢琴主修,钢琴辅修,音乐理论
标签：专业课老师,理论课老师,院长`

  // 解析模板文本
  const parseTemplateText = (text: string): TeacherImportData[] => {
    const teachers: TeacherImportData[] = []
    const blocks = text.split('\n\n').filter(block => block.trim())
    
    blocks.forEach(block => {
      const lines = block.split('\n').filter(line => line.trim())
      const teacher: TeacherImportData = {
        name: '',
        teacherId: '',
        title: '',
        department: '',
        instrument: '',
        bio: '',
        email: '',
        phone: '',
        roles: [],
        courses: [],
        tags: []
      }
      
      lines.forEach(line => {
        const [key, value] = line.split('：').map(s => s.trim())
        if (!key || !value) return
        
        switch (key) {
          case '姓名':
            teacher.name = value
            break
          case '工号':
            teacher.teacherId = value
            break
          case '职位':
            teacher.title = value
            break
          case '部门':
            teacher.department = value
            break
          case '乐器':
            teacher.instrument = value
            break
          case '简介':
            teacher.bio = value
            break
          case '邮箱':
            teacher.email = value
            break
          case '电话':
            teacher.phone = value
            break
          case '角色':
            teacher.roles = value.split(',').map(s => s.trim())
            break
          case '课程':
            teacher.courses = value.split(',').map(s => s.trim())
            break
          case '标签':
            teacher.tags = value.split(',').map(s => s.trim())
            break
        }
      })
      
      if (teacher.name && teacher.teacherId) {
        teachers.push(teacher)
      }
    })
    
    return teachers
  }

  // 预览导入数据
  const previewImport = () => {
    if (importMode === 'template') {
      const teachers = parseTemplateText(templateText)
      setManualTeachers(teachers)
    }
    setShowPreview(true)
  }

  // 执行导入
  const executeImport = async () => {
    setIsImporting(true)
    setImportResults([])
    
    try {
      const response = await fetch('/api/admin/teachers/bulk-import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          teachers: manualTeachers,
          mode: importMode
        }),
      })
      
      const json = await response.json()
      const results = json.success ? json.data : json
      setImportResults(results)
    } catch (error) {
      console.error('导入失败:', error)
      setImportResults([{
        success: false,
        message: '导入过程中发生错误',
        errors: [error instanceof Error ? error.message : '未知错误']
      }])
    } finally {
      setIsImporting(false)
    }
  }

  // 添加手动教师
  const addManualTeacher = () => {
    setManualTeachers([...manualTeachers, {
      name: '',
      teacherId: '',
      title: '',
      department: '',
      instrument: '',
      bio: '',
      email: '',
      phone: '',
      roles: [],
      courses: [],
      tags: []
    }])
  }

  // 更新手动教师
  const updateManualTeacher = (index: number, field: keyof TeacherImportData, value: any) => {
    const updated = [...manualTeachers]
    updated[index] = { ...updated[index], [field]: value }
    setManualTeachers(updated)
  }

  // 删除手动教师
  const removeManualTeacher = (index: number) => {
    setManualTeachers(manualTeachers.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            教师批量导入
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={importMode} onValueChange={(value) => setImportMode(value as 'template' | 'manual')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="template">模板导入</TabsTrigger>
              <TabsTrigger value="manual">手动添加</TabsTrigger>
            </TabsList>
            
            <TabsContent value="template" className="space-y-4">
              <div>
                <Label htmlFor="template">模板格式</Label>
                <p className="text-sm text-gray-600 mb-2">
                  请按照以下格式输入教师信息，每个教师之间用空行分隔：
                </p>
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <pre className="text-sm whitespace-pre-wrap">{templateExample}</pre>
                </div>
                <textarea
                  id="template"
                  value={templateText}
                  onChange={(e) => setTemplateText(e.target.value)}
                  placeholder="请粘贴教师信息模板..."
                  className="w-full h-64 p-3 border rounded-lg resize-none"
                />
              </div>
            </TabsContent>
            
            <TabsContent value="manual" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">手动添加教师</h3>
                <Button onClick={addManualTeacher} variant="outline">
                  <Users className="h-4 w-4 mr-2" />
                  添加教师
                </Button>
              </div>
              
              <div className="space-y-4">
                {manualTeachers.map((teacher, index) => (
                  <Card key={index}>
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-base">教师 {index + 1}</CardTitle>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeManualTeacher(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label>姓名 *</Label>
                          <Input
                            value={teacher.name}
                            onChange={(e) => updateManualTeacher(index, 'name', e.target.value)}
                            placeholder="请输入姓名"
                          />
                        </div>
                        <div>
                          <Label>工号 *</Label>
                          <Input
                            value={teacher.teacherId}
                            onChange={(e) => updateManualTeacher(index, 'teacherId', e.target.value)}
                            placeholder="请输入工号"
                          />
                        </div>
                        <div>
                          <Label>职位</Label>
                          <Input
                            value={teacher.title}
                            onChange={(e) => updateManualTeacher(index, 'title', e.target.value)}
                            placeholder="如：讲师、副教授"
                          />
                        </div>
                        <div>
                          <Label>部门</Label>
                          <Select value={teacher.department} onValueChange={(value) => updateManualTeacher(index, 'department', value)}>
                            <SelectTrigger>
                              <SelectValue placeholder="选择部门" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="管弦系">管弦系</SelectItem>
                              <SelectItem value="键盘系">键盘系</SelectItem>
                              <SelectItem value="声乐系">声乐系</SelectItem>
                              <SelectItem value="作曲系">作曲系</SelectItem>
                              <SelectItem value="指挥系">指挥系</SelectItem>
                              <SelectItem value="教务处">教务处</SelectItem>
                              <SelectItem value="学务处">学务处</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>乐器/专业</Label>
                          <Input
                            value={teacher.instrument}
                            onChange={(e) => updateManualTeacher(index, 'instrument', e.target.value)}
                            placeholder="如：小提琴、钢琴"
                          />
                        </div>
                        <div>
                          <Label>邮箱</Label>
                          <Input
                            type="email"
                            value={teacher.email}
                            onChange={(e) => updateManualTeacher(index, 'email', e.target.value)}
                            placeholder="请输入邮箱"
                          />
                        </div>
                      </div>
                      <div>
                        <Label>简介</Label>
                        <textarea
                          value={teacher.bio}
                          onChange={(e) => updateManualTeacher(index, 'bio', e.target.value)}
                          placeholder="请输入教师简介"
                          className="w-full h-20 p-2 border rounded-lg resize-none"
                        />
                      </div>
                      <div>
                        <Label>角色权限</Label>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {['teacher', 'academic_assistant', 'academic_office', 'dean', 'devops', 'admin'].map(role => (
                            <label key={role} className="flex items-center space-x-1">
                              <input
                                type="checkbox"
                                checked={teacher.roles.includes(role)}
                                onChange={(e) => {
                                  const newRoles = e.target.checked
                                    ? [...teacher.roles, role]
                                    : teacher.roles.filter(r => r !== role)
                                  updateManualTeacher(index, 'roles', newRoles)
                                }}
                              />
                              <span className="text-sm">{role}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
          
          <div className="flex gap-3 mt-6">
            <Button onClick={previewImport} variant="outline">
              <CheckCircle className="h-4 w-4 mr-2" />
              预览导入
            </Button>
            <Button 
              onClick={executeImport} 
              disabled={isImporting || manualTeachers.length === 0}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Upload className="h-4 w-4 mr-2" />
              {isImporting ? '导入中...' : '执行导入'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 导入结果 */}
      {importResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              导入结果
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {importResults.map((result, index) => (
                <div key={index} className={`p-3 rounded-lg border ${
                  result.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-center gap-2">
                    {result.success ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-red-600" />
                    )}
                    <span className={`font-medium ${
                      result.success ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {result.message}
                    </span>
                  </div>
                  {result.errors && result.errors.length > 0 && (
                    <ul className="mt-2 text-sm text-red-700">
                      {result.errors.map((error, i) => (
                        <li key={i}>• {error}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}


