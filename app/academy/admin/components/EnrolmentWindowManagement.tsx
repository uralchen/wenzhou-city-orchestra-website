"use client"
import { useState } from 'react'
import { EmptyState } from '@/components/academy/states'

interface EnrolmentWindow {
  id: number
  scope: string
  open: boolean
  startAt?: string
  endAt?: string
  createdBy?: number
  createdAt: string
  updatedAt: string
}

interface EnrolmentWindowManagementProps {
  enrolmentData: {
    windows: EnrolmentWindow[]
    globalStatus: boolean
  }
}

export default function EnrolmentWindowManagement({ enrolmentData }: EnrolmentWindowManagementProps) {
  const [loading, setLoading] = useState(false)
  const [selectedScope, setSelectedScope] = useState<'global' | 'student' | 'class'>('global')
  const [studentId, setStudentId] = useState('')
  const [className, setClassName] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  const handleToggleGlobal = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/enrolment-window', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope: 'global',
          open: !enrolmentData?.globalStatus,
          startAt: startDate || null,
          endAt: endDate || null
        })
      })
      
      if (response.ok) {
        alert('全局选课状态已更新！')
        window.location.reload()
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '操作失败，请重试')
      }
    } catch (error) {
      alert('操作失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateWindow = async () => {
    if (selectedScope === 'student' && !studentId) {
      alert('请输入学生学号')
      return
    }
    if (selectedScope === 'class' && !className) {
      alert('请输入班级名称')
      return
    }

    setLoading(true)
    try {
      let scope = 'global'
      if (selectedScope === 'student') scope = `student:${studentId}`
      if (selectedScope === 'class') scope = `class:${className}`

      const response = await fetch('/api/admin/enrolment-window', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope,
          open: isOpen,
          startAt: startDate || null,
          endAt: endDate || null
        })
      })
      
      if (response.ok) {
        alert('选课窗口已创建！')
        window.location.reload()
      } else {
        const json = await response.json().catch(() => ({}))
        alert(json.error?.message || json.error || '操作失败，请重试')
      }
    } catch (error) {
      alert('操作失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const getScopeLabel = (scope: string) => {
    if (scope === 'global') return '全局'
    if (scope.startsWith('student:')) return `学生: ${scope.split(':')[1]}`
    if (scope.startsWith('class:')) return `班级: ${scope.split(':')[1]}`
    return scope
  }

  const getStatusColor = (open: boolean) => {
    return open ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
  }

  const getStatusText = (open: boolean) => {
    return open ? '已开放' : '已关闭'
  }

  return (
    <div className="space-y-6">
      {/* 全局选课控制 */}
      <div className="border border-border bg-paper p-6">
        <h2 className="mb-4 font-serif text-xl font-semibold text-ink">全局选课控制</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-2">当前状态</p>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(enrolmentData?.globalStatus || false)}`}>
              {getStatusText(enrolmentData?.globalStatus || false)}
            </span>
          </div>
          <button
            onClick={handleToggleGlobal}
            disabled={loading}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              enrolmentData?.globalStatus
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-green-500 text-white hover:bg-green-600'
            } disabled:opacity-50`}
          >
            {loading ? '处理中...' : (enrolmentData?.globalStatus ? '关闭选课' : '开启选课')}
          </button>
        </div>
      </div>

      {/* 创建新的选课窗口 */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">创建选课窗口</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">适用范围</label>
            <select
              value={selectedScope}
              onChange={(e) => setSelectedScope(e.target.value as 'global' | 'student' | 'class')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="global">全局</option>
              <option value="student">单个学生</option>
              <option value="class">班级</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">状态</label>
            <select
              value={isOpen ? 'true' : 'false'}
              onChange={(e) => setIsOpen(e.target.value === 'true')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="true">开放</option>
              <option value="false">关闭</option>
            </select>
          </div>

          {selectedScope === 'student' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">学生学号</label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="请输入学生学号"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          )}

          {selectedScope === 'class' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">班级名称</label>
              <input
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="请输入班级名称"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">开始时间</label>
            <input
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">结束时间</label>
            <input
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={handleCreateWindow}
            disabled={loading}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors"
          >
            {loading ? '创建中...' : '创建选课窗口'}
          </button>
        </div>
      </div>

      {/* 选课窗口列表 */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">选课窗口历史</h2>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">适用范围</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">开始时间</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">结束时间</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {(enrolmentData?.windows || []).map((window) => (
                <tr key={window.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {getScopeLabel(window.scope)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(window.open)}`}>
                      {getStatusText(window.open)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {window.startAt ? new Date(window.startAt).toLocaleString('zh-CN') : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {window.endAt ? new Date(window.endAt).toLocaleString('zh-CN') : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(window.createdAt).toLocaleString('zh-CN')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button className="text-blue-600 hover:text-blue-800">编辑</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {(!enrolmentData?.windows || enrolmentData.windows.length === 0) && (
          <EmptyState
            title="暂无选课窗口记录"
            description="创建选课窗口后，学生将可在指定时间段内选课。"
          />
        )}
      </div>
    </div>
  )
}


