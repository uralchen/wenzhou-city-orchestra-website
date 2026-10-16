'use client'

import { useMemo, useState } from 'react'
import { ErrorState } from '@/components/academy/states'
import TableBodyState from '@/components/academy/states/TableBodyState'

type InquiryItem = {
  id: string
  source: string
  category: string
  name: string
  phone: string | null
  email: string | null
  subject: string | null
  message: string
  status: string
  notes: string | null
  assignedToId: number | null
  assignedTo?: { id: number; username: string; name: string | null } | null
  createdAt: string
  updatedAt: string
}

type InquiryManagementProps = {
  initialData: {
    items: InquiryItem[]
    total: number
    page: number
    pageSize: number
  } | null
}

const STATUS_OPTIONS = [
  { value: '', label: '全部状态' },
  { value: 'NEW', label: '新建' },
  { value: 'CONTACTED', label: '已联系' },
  { value: 'FOLLOWING', label: '跟进中' },
  { value: 'COMPLETED', label: '已完成' },
  { value: 'ARCHIVED', label: '已归档' },
]

const CATEGORY_OPTIONS = [
  { value: '', label: '全部类别' },
  { value: 'GENERAL', label: '一般咨询' },
  { value: 'ACADEMY_ADMISSION', label: '学院招生' },
  { value: 'CONCERT', label: '音乐会' },
  { value: 'VENUE_RENTAL', label: '场地租赁' },
  { value: 'MEDIA', label: '媒体合作' },
  { value: 'SPONSORSHIP', label: '赞助' },
]

const SOURCE_OPTIONS = [
  { value: '', label: '全部来源' },
  { value: 'WEBSITE', label: '官网' },
  { value: 'ACADEMY', label: '学院' },
  { value: 'CONCERT', label: '音乐会' },
  { value: 'VENUE', label: '场地' },
  { value: 'PARTNER', label: '合作伙伴' },
]

const STATUS_LABELS: Record<string, string> = {
  NEW: '新建',
  CONTACTED: '已联系',
  FOLLOWING: '跟进中',
  COMPLETED: '已完成',
  ARCHIVED: '已归档',
}

function labelOf(map: { value: string; label: string }[], value: string) {
  return map.find((item) => item.value === value)?.label || value
}

export default function InquiryManagement({ initialData }: InquiryManagementProps) {
  const [items, setItems] = useState<InquiryItem[]>(initialData?.items || [])
  const [total, setTotal] = useState(initialData?.total || 0)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [category, setCategory] = useState('')
  const [source, setSource] = useState('')
  const [selected, setSelected] = useState<InquiryItem | null>(null)
  const [notes, setNotes] = useState('')
  const [assignedToId, setAssignedToId] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const filteredCount = useMemo(() => items.length, [items])

  const loadInquiries = async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const params = new URLSearchParams()
      if (search.trim()) params.set('search', search.trim())
      if (status) params.set('status', status)
      if (category) params.set('category', category)
      if (source) params.set('source', source)

      const res = await fetch(`/api/admin/inquiries?${params.toString()}`)
      const json = await res.json()
      if (res.ok && json.success) {
        setItems(json.data.items)
        setTotal(json.data.total)
      } else {
        setLoadError(json.error?.message || '咨询数据加载失败')
      }
    } catch {
      setLoadError('网络异常，无法加载咨询数据')
    } finally {
      setLoading(false)
    }
  }

  const openDetail = (item: InquiryItem) => {
    setSelected(item)
    setNotes(item.notes || '')
    setAssignedToId(item.assignedToId ? String(item.assignedToId) : '')
  }

  const patchInquiry = async (payload: Record<string, unknown>) => {
    if (!selected) return
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/inquiries/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        alert(json.error?.message || '更新失败')
        return
      }

      const updated = json.data as InquiryItem
      setItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      setSelected(updated)
      setNotes(updated.notes || '')
      setAssignedToId(updated.assignedToId ? String(updated.assignedToId) : '')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <input
          className="rounded-lg border border-slate-300 px-3 py-2"
          placeholder="搜索姓名、电话、邮箱、留言..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="rounded-lg border border-slate-300 px-3 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value || 'all'} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <select className="rounded-lg border border-slate-300 px-3 py-2" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value || 'all'} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <select className="rounded-lg border border-slate-300 px-3 py-2" value={source} onChange={(e) => setSource(e.target.value)}>
          {SOURCE_OPTIONS.map((opt) => (
            <option key={opt.value || 'all'} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">共 {total} 条咨询，当前显示 {filteredCount} 条</p>
        <button
          type="button"
          onClick={loadInquiries}
          disabled={loading}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? '加载中...' : '筛选'}
        </button>
      </div>

      <div className="overflow-x-auto">
        {loadError ? (
          <ErrorState message={loadError} onRetry={loadInquiries} />
        ) : (
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs text-slate-500">时间</th>
              <th className="px-4 py-2 text-left text-xs text-slate-500">姓名</th>
              <th className="px-4 py-2 text-left text-xs text-slate-500">来源</th>
              <th className="px-4 py-2 text-left text-xs text-slate-500">类别</th>
              <th className="px-4 py-2 text-left text-xs text-slate-500">状态</th>
              <th className="px-4 py-2 text-left text-xs text-slate-500">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {loading ? (
              <TableBodyState colSpan={6} state="loading" />
            ) : items.length === 0 ? (
              <TableBodyState
                colSpan={6}
                state="empty"
                emptyTitle="暂无咨询"
                emptyDescription="外部表单提交后将显示在这里。"
              />
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-2 text-sm text-slate-500">{new Date(item.createdAt).toLocaleString('zh-CN')}</td>
                  <td className="px-4 py-2">{item.name}</td>
                  <td className="px-4 py-2">{labelOf(SOURCE_OPTIONS, item.source)}</td>
                  <td className="px-4 py-2">{labelOf(CATEGORY_OPTIONS, item.category)}</td>
                  <td className="px-4 py-2">{STATUS_LABELS[item.status] || item.status}</td>
                  <td className="px-4 py-2">
                    <button type="button" className="text-blue-600 hover:text-blue-800" onClick={() => openDetail(item)}>
                      查看
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        )}
      </div>

      {selected && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{selected.name}</h3>
              <p className="text-sm text-slate-500">
                {selected.phone || '-'} · {selected.email || '-'}
              </p>
            </div>
            <button type="button" className="text-slate-500 hover:text-slate-700" onClick={() => setSelected(null)}>
              关闭
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <p><span className="text-slate-500">来源：</span>{labelOf(SOURCE_OPTIONS, selected.source)}
              {selected.source === 'ACADEMY' ? '（学院招生）' : selected.source === 'CONCERT' ? '（演出咨询）' : ''}
            </p>
            <p><span className="text-slate-500">类别：</span>{labelOf(CATEGORY_OPTIONS, selected.category)}</p>
            <p><span className="text-slate-500">主题：</span>{selected.subject || '-'}</p>
            <p><span className="text-slate-500">状态：</span>{STATUS_LABELS[selected.status] || selected.status}</p>
            <p><span className="text-slate-500">负责人：</span>{selected.assignedTo?.name || selected.assignedTo?.username || '未指定'}</p>
            <p><span className="text-slate-500">最近更新：</span>{selected.updatedAt ? new Date(selected.updatedAt).toLocaleString('zh-CN') : '-'}</p>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            下一步：
            {selected.status === 'NEW' && '联系家长并更新为「已联系」。'}
            {selected.status === 'CONTACTED' && '持续跟进，必要时指派负责人。'}
            {selected.status === 'FOLLOWING' && '记录跟进备注，完成后标记「已完成」。'}
            {selected.status === 'COMPLETED' && '可归档；如需回访请改回「跟进中」。'}
            {selected.status === 'ARCHIVED' && '已归档，仅供查询。'}
          </div>

          <div className="rounded-lg bg-white p-4 text-sm whitespace-pre-wrap">{selected.message}</div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select
              className="rounded-lg border border-slate-300 px-3 py-2"
              value={selected.status}
              onChange={(e) => patchInquiry({ status: e.target.value })}
              disabled={loading}
            >
              {STATUS_OPTIONS.filter((opt) => opt.value).map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>

            <input
              className="rounded-lg border border-slate-300 px-3 py-2"
              placeholder="负责人用户 ID"
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
            />

            <button
              type="button"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
              disabled={loading}
              onClick={() =>
                patchInquiry({
                  assignedToId: assignedToId.trim() ? Number(assignedToId) : null,
                })
              }
            >
              保存负责人
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-sm text-slate-600">内部备注</label>
            <textarea
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <button
              type="button"
              className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
              disabled={loading}
              onClick={() => patchInquiry({ notes })}
            >
              保存备注
            </button>
          </div>

          {selected.status !== 'ARCHIVED' && (
            <button
              type="button"
              className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-white disabled:opacity-50"
              disabled={loading}
              onClick={() => patchInquiry({ status: 'ARCHIVED' })}
            >
              归档
            </button>
          )}
        </div>
      )}
    </div>
  )
}
