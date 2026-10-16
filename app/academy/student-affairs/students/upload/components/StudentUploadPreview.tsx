'use client'

import { useState } from 'react'
import { CheckCircle, XCircle, AlertCircle, Phone, MapPin, Calendar, BookOpen } from 'lucide-react'

interface StudentData {
  studentId: string
  name: string
  gender: string
  major: string
  className: string
  admissionYear: string
  contactPhone?: string
  address?: string
  status: string
  notes: string
}

interface StudentUploadPreviewProps {
  data: StudentData[]
}

const inputClass =
  'w-full max-w-md rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-navy'

export default function StudentUploadPreview({ data }: StudentUploadPreviewProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const filteredData = data.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.major.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalPages = Math.ceil(filteredData.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-navy" />
      case 'inactive':
        return <XCircle className="h-4 w-4 text-muted" />
      default:
        return <AlertCircle className="h-4 w-4 text-muted" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {[
          { label: '总学生数', value: data.length },
          { label: '有效学生', value: data.filter(s => s.status === 'active').length },
          { label: '专业数量', value: new Set(data.map(s => s.major)).size },
          { label: '入学年份', value: new Set(data.map(s => s.admissionYear)).size },
        ].map((item) => (
          <div key={item.label} className="portal-panel p-4">
            <div className="font-serif text-2xl font-semibold text-ink">{item.value}</div>
            <div className="mt-1 text-sm text-muted">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="portal-panel p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-ink">学生信息预览</h2>
          <p className="mt-1 text-sm text-muted">
            显示前 {itemsPerPage} 条记录，共 {filteredData.length} 名学生
          </p>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input
            placeholder="搜索学生姓名、学号或专业..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={inputClass}
          />
          <span className="rounded-sm border border-border px-2 py-1 text-xs text-muted">
            显示 {paginatedData.length} / {filteredData.length}
          </span>
        </div>

        <div className="overflow-x-auto border border-border rounded-md">
          <table className="data-table">
            <thead>
              <tr>
                <th>状态</th>
                <th>学号</th>
                <th>姓名</th>
                <th>性别</th>
                <th>专业</th>
                <th>班级</th>
                <th>入学年份</th>
                <th>联系方式</th>
                <th>地址</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((student, index) => (
                <tr key={index}>
                  <td>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(student.status)}
                      <span className="text-xs text-muted">
                        {student.status === 'active' ? '有效' : '无效'}
                      </span>
                    </div>
                  </td>
                  <td className="font-mono text-sm">{student.studentId}</td>
                  <td className="font-medium">{student.name}</td>
                  <td>
                    <span className="rounded-sm border border-border px-2 py-0.5 text-xs text-muted">
                      {student.gender}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <BookOpen className="h-3 w-3 text-muted" />
                      <span className="text-sm">{student.major}</span>
                    </div>
                  </td>
                  <td>
                    <span className="rounded-sm border border-border px-2 py-0.5 text-xs text-muted">
                      {student.className}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-muted" />
                      <span className="text-sm">{student.admissionYear}</span>
                    </div>
                  </td>
                  <td>
                    {student.contactPhone ? (
                      <div className="flex items-center gap-1">
                        <Phone className="h-3 w-3 text-muted" />
                        <span className="text-sm">{student.contactPhone}</span>
                      </div>
                    ) : (
                      <span className="text-sm text-muted">未填写</span>
                    )}
                  </td>
                  <td>
                    {student.address ? (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-muted" />
                        <span className="max-w-32 truncate text-sm" title={student.address}>
                          {student.address}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-muted">未填写</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <div className="text-sm text-muted">
              显示第 {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredData.length)} 条，
              共 {filteredData.length} 条记录
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="btn-outline px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                上一页
              </button>
              <span className="text-sm text-muted">
                第 {currentPage} / {totalPages} 页
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="btn-outline px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="portal-panel p-5">
        <div className="mb-4 flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-muted" />
          <h2 className="font-semibold text-ink">数据质量检查</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <h4 className="font-medium text-ink">缺失信息统计</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">缺少联系方式：</span>
                <span className="text-ink">{data.filter(s => !s.contactPhone).length} 人</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">缺少地址信息：</span>
                <span className="text-ink">{data.filter(s => !s.address).length} 人</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">性别未填写：</span>
                <span className="text-ink">{data.filter(s => s.gender === '未知').length} 人</span>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium text-ink">专业分布</h4>
            <div className="space-y-1 text-sm">
              {Object.entries(
                data.reduce((acc, student) => {
                  acc[student.major] = (acc[student.major] || 0) + 1
                  return acc
                }, {} as Record<string, number>)
              ).map(([major, count]) => (
                <div key={major} className="flex justify-between">
                  <span className="text-muted">{major}：</span>
                  <span className="text-ink">{count} 人</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
