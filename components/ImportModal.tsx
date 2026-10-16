"use client"

import { useState } from 'react'
import { X, Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react'

interface ImportModalProps {
  open: boolean
  onClose: () => void
  type: 'teacher' | 'student' | 'course' | 'content' | 'homepage_announcements' | 'about_roles' | 'current_season' | 'past_concerts'
}

interface ParseResult {
  success: boolean
  parsed: number
  created: number
  updated: number
  errors: Array<{
    line: number
    message: string
  }>
}

const templates = {
  teacher: `姓名：张乔希
科目：小提琴
标签：专业课老师, 乐团老师
展示在官网：是

姓名：李华
科目：钢琴
标签：理论课老师
展示在官网：否`,

  student: `学号：2025001
姓名：陈俊昊
主修：小提琴
辅修：作曲
指导教师：张乔希
年级：2025级

学号：2025002
姓名：王小明
主修：钢琴
辅修：指挥
指导教师：李华
年级：2025级`,

  course: `课程名：音乐美学
类型：音乐必修课
阶段：5
授课教师：倪佩英

课程名：小提琴演奏技巧
类型：专业课
阶段：3
授课教师：张乔希`,

  content: `标题：乐团最新演出
分类：演出公告
内容：温州城交交响乐团将于下月举办新年音乐会
可见：是

标题：学院招生信息
分类：学院公告
内容：2025年春季招生开始报名
可见：是`,

  // 首页公告格式
  homepage_announcements: `标题：温州城交交响乐团2025新年音乐会
日期：2025年1月15日
标签：音乐会,新年
简介：温州城交交响乐团将于2025年1月15日在温州大剧院举办新年音乐会，演出曲目包括贝多芬第九交响曲等经典作品。

标题：学院春季招生开始
日期：2025年3月1日
标签：招生,学院
简介：温城交乐队学院2025年春季招生正式开始，欢迎有志于音乐学习的青年学子报名。`,

  // 角色分组格式
  about_roles: `一、乐团艺术总监：
姓名：池如淮
头衔/职位：艺术总监
声部（首席）：指挥
简介：旅美指挥家，温州城交交响乐团创始人，致力于推广古典音乐教育。

二、常任指挥：
姓名：张明
头衔/职位：常任指挥
声部（首席）：指挥
简介：青年指挥家，毕业于中央音乐学院，具有丰富的乐团指挥经验。

三、各声部首席：
姓名：李华
头衔/职位：小提琴首席
声部（首席）：小提琴
简介：国家一级演奏员，曾担任多个知名乐团首席。

姓名：王强
头衔/职位：大提琴首席
声部（首席）：大提琴
简介：国际比赛获奖者，具有深厚的音乐造诣。`,

  // 本季音乐会格式
  current_season: `标题：2025新年音乐会
日期：2025年1月15日
场地：温州大剧院

标题：春季交响音乐会
日期：2025年4月20日
场地：温州音乐厅

标题：夏季室内乐音乐会
日期：2025年7月10日
场地：温州文化中心`,

  // 往期音乐会格式
  past_concerts: `标题：2024新年音乐会
日期：2024年1月15日
场地：温州大剧院

标题：春季交响音乐会
日期：2024年4月20日
场地：温州音乐厅

标题：夏季室内乐音乐会
日期：2024年7月10日
场地：温州文化中心`
}

export default function ImportModal({ open, onClose, type }: ImportModalProps) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ParseResult | null>(null)
  const [errorLines, setErrorLines] = useState<number[]>([])

  const handleTemplateClick = () => {
    setContent(templates[type])
    setResult(null)
    setErrorLines([])
  }

  const handleImport = async () => {
    if (!content.trim()) return

    setLoading(true)
    setResult(null)
    setErrorLines([])

    try {
      const response = await fetch('/api/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type,
          content: content.trim()
        })
      })

      const json = await response.json()
      
      const data = json.success ? json.data : json
      
      if (response.ok && json.success !== false) {
        setResult(data)
        if (data.errors && data.errors.length > 0) {
          setErrorLines(data.errors.map((e: any) => e.line))
        }
        
        // 显示成功提示
        if (data.success) {
          // 这里可以添加toast通知
          console.log(`成功导入 ${data.created} 条记录，更新 ${data.updated} 条记录`)
        }
      } else {
        console.error('导入失败:', json.error?.message || json.error)
      }
    } catch (error) {
      console.error('导入错误:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTypeLabel = () => {
    switch (type) {
      case 'teacher': return '教师信息'
      case 'student': return '学生信息'
      case 'course': return '课程信息'
      case 'content': return '内容信息'
      case 'homepage_announcements': return '首页公告'
      case 'about_roles': return '角色分组'
      case 'current_season': return '本季音乐会'
      case 'past_concerts': return '往期音乐会'
      default: return '数据'
    }
  }

  const renderContentWithErrors = () => {
    if (errorLines.length === 0) return content

    return content.split('\n').map((line, index) => {
      const isError = errorLines.includes(index + 1)
      return (
        <div
          key={index}
          className={isError ? 'bg-red-100 text-red-800 px-2 py-1 rounded' : ''}
        >
          {line}
        </div>
      )
    })
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Upload className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">批量导入{getTypeLabel()}</h2>
              <p className="text-sm text-gray-600">粘贴模版数据，系统将自动解析并导入</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Template Button */}
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium text-gray-900">数据模版</h3>
              <p className="text-sm text-gray-600">点击下方按钮自动填入示例模版</p>
            </div>
            <button
              onClick={handleTemplateClick}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <FileText className="h-4 w-4" />
              <span>使用示例模版</span>
            </button>
          </div>

          {/* Text Area */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              粘贴{getTypeLabel()}数据
            </label>
            <div className="relative">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`请粘贴${getTypeLabel()}数据，每行一个字段，用空行分隔不同记录...`}
                className="w-full h-64 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
              />
              {errorLines.length > 0 && (
                <div className="absolute top-2 right-2 flex items-center space-x-1 text-red-600 text-xs">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errorLines.length} 行有错误</span>
                </div>
              )}
            </div>
            
            {/* Error Lines Display */}
            {errorLines.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-center space-x-2 text-red-800 text-sm font-medium mb-2">
                  <AlertCircle className="h-4 w-4" />
                  <span>错误行高亮显示：</span>
                </div>
                <div className="space-y-1 text-sm">
                  {renderContentWithErrors()}
                </div>
              </div>
            )}
          </div>

          {/* Result Display */}
          {result && (
            <div className={`p-4 rounded-lg ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <div className="flex items-center space-x-2 mb-2">
                {result.success ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-600" />
                )}
                <span className={`font-medium ${result.success ? 'text-green-800' : 'text-red-800'}`}>
                  {result.success ? '导入完成' : '导入失败'}
                </span>
              </div>
              <div className="text-sm space-y-1">
                <p className={result.success ? 'text-green-700' : 'text-red-700'}>
                  解析记录：{result.parsed} 条
                </p>
                <p className={result.success ? 'text-green-700' : 'text-red-700'}>
                  新增记录：{result.created} 条
                </p>
                <p className={result.success ? 'text-green-700' : 'text-red-700'}>
                  更新记录：{result.updated} 条
                </p>
                {result.errors && result.errors.length > 0 && (
                  <div className="mt-2">
                    <p className="text-red-700 font-medium">错误详情：</p>
                    {result.errors.map((error, index) => (
                      <p key={index} className="text-red-600 text-xs">
                        第{error.line}行：{error.message}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleImport}
            disabled={loading || !content.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                <span>导入中...</span>
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                <span>解析与上传</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
