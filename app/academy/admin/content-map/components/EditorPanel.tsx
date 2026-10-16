"use client"
import { useEffect, useState } from "react"
import Preview from "./Preview"
import PhotoPositioningTool from "./PhotoPositioningTool"
import { EmptyState } from "@/components/academy/states"
import { History } from "lucide-react"

type SectionKey =
  | "homepage" | "homepage.announcements" | "homepage.recentConcerts"
  | "navbar"
  | "about" | "about.roles"
  | "concerts.currentSeason" | "concerts.past"
  | "partners" | "media" | "contact" | "seo" | "academy" | "studentPortal"
  | "staff" | "members"
  | "recycleBin" | "history"

export default function EditorPanel({ sectionKey, value, onSave }: { sectionKey: SectionKey; value: any; onSave: (v: any) => Promise<void> | void }) {
  const [form, setForm] = useState<any>(value || {})
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string>("")
  const [uploadingFiles, setUploadingFiles] = useState<Set<string>>(new Set())
  const [positioningTool, setPositioningTool] = useState<{
    isOpen: boolean
    imageUrl: string
    currentPosition: string
    onSave: (position: string) => void
  }>({
    isOpen: false,
    imageUrl: '',
    currentPosition: 'center center',
    onSave: () => {}
  })

  // 规范化数据结构，确保数组字段始终是数组
  const normalizeFormData = (data: any): any => {
    if (!data || typeof data !== 'object') return {}
    
    const normalized = { ...data }
    
    // 规范化 announcements（可能是对象或数组）
    if (normalized.announcements) {
      if (Array.isArray(normalized.announcements)) {
        // 已经是数组，保持不变
      } else if (typeof normalized.announcements === 'object') {
        // 如果是对象，转换为数组
        normalized.announcements = Object.values(normalized.announcements).filter(item => item !== null && item !== undefined)
      } else {
        normalized.announcements = []
      }
    } else {
      normalized.announcements = []
    }
    
    // 规范化其他可能的数组字段
    if (normalized.currentSeason && !Array.isArray(normalized.currentSeason)) {
      normalized.currentSeason = typeof normalized.currentSeason === 'object' 
        ? Object.values(normalized.currentSeason).filter(item => item !== null && item !== undefined)
        : []
    }
    
    if (normalized.past && !Array.isArray(normalized.past)) {
      normalized.past = typeof normalized.past === 'object'
        ? Object.values(normalized.past).filter(item => item !== null && item !== undefined)
        : []
    }
    
    return normalized
  }

  useEffect(() => {
    const normalized = normalizeFormData(value || {})
    setForm(normalized)
  }, [value])

  const upload = async (file: File) => {
    const fd = new FormData()
    fd.append("file", file)
    const res = await fetch("/api/upload", { method: "POST", body: fd })
    const json = await res.json().catch(() => ({}))
    if (!res.ok || json.success === false) {
      throw new Error(json?.error?.message || "上传失败，请确认已登录且具有内容管理权限")
    }
    const payload = json.success ? json.data : json
    return payload.url as string
  }

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const f = e.target.files?.[0]
    if (!f) return
    
    // 添加上传状态
    setUploadingFiles(prev => new Set(prev).add(field))
    
    try {
      const url = await upload(f)
      
      // 支持嵌套字段，如 announcements.0.image 或 roles.director.0.photo
      if (field.includes('.')) {
        const parts = field.split('.')
        if (parts.length === 4) {
          // 处理 roles.director.0.photo 格式 (parent.groupKey.index.child)
          const [parent, groupKey, index, child] = parts
          setForm((prev: any) => {
            // 确保嵌套结构存在
            if (!prev[parent]) prev[parent] = {}
            if (!prev[parent][groupKey]) prev[parent][groupKey] = []
            if (!Array.isArray(prev[parent][groupKey])) {
              console.warn(`Expected array for ${parent}.${groupKey}, got:`, typeof prev[parent][groupKey])
              return prev
            }
            
            return {
              ...prev,
              [parent]: {
                ...prev[parent],
                [groupKey]: prev[parent][groupKey].map((item: any, i: number) => 
                  i === parseInt(index) ? { ...item, [child]: url } : item
                )
              }
            }
          })
        } else if (parts.length === 3) {
          // 处理 announcements.0.image 格式 (parent.index.child)
          const [parent, index, child] = parts
          setForm((prev: any) => {
            // 确保父级是数组
            if (!prev[parent]) prev[parent] = []
            if (!Array.isArray(prev[parent])) {
              console.warn(`Expected array for ${parent}, got:`, typeof prev[parent])
              return prev
            }
            
            return {
              ...prev,
              [parent]: prev[parent].map((item: any, i: number) => 
                i === parseInt(index) ? { ...item, [child]: url } : item
              )
            }
          })
        } else if (parts.length === 2) {
          // 处理简单的嵌套字段 (parent.child)
          const [parent, child] = parts
          setForm((prev: any) => ({
            ...prev,
            [parent]: {
              ...prev[parent],
              [child]: url
            }
          }))
        }
      } else {
        setForm((prev: any) => ({ ...prev, [field]: url }))
      }
      
      // 显示成功提示：明确关联字段，避免误以为已发布到页面
      setToast(`图片已上传并写入字段「${field}」。请点击保存后公开页才会更新。`)
      setTimeout(() => setToast(""), 4500)
      
    } catch (error) {
      console.error('Upload failed:', error)
      setToast("图片上传失败，请重试")
      setTimeout(() => setToast(""), 3000)
    } finally {
      // 移除上传状态
      setUploadingFiles(prev => {
        const newSet = new Set(prev)
        newSet.delete(field)
        return newSet
      })
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await onSave(form)
      setToast("已保存并即时发布：公开页面将立即反映本次修改（当前无草稿发布流程）。")
      setTimeout(() => setToast(""), 4000)
    } catch (e) {
      setToast(e instanceof Error ? e.message : "保存失败，请重试")
      setTimeout(() => setToast(""), 4000)
    } finally {
      setSaving(false)
    }
  }

  // 打开照片定位工具
  const openPositioningTool = (imageUrl: string, currentPosition: string, onSave: (position: string) => void) => {
    setPositioningTool({
      isOpen: true,
      imageUrl,
      currentPosition,
      onSave
    })
  }

  // 关闭照片定位工具
  const closePositioningTool = () => {
    setPositioningTool({
      isOpen: false,
      imageUrl: '',
      currentPosition: 'center center',
      onSave: () => {}
    })
  }

  const addVideo = () => {
    const newVideo = {
      id: Date.now(),
      title: "新视频",
      url: "",
      description: "视频描述"
    }
    setForm((prev: any) => ({
      ...prev,
      videos: [...(prev.videos || []), newVideo]
    }))
  }

  const removeVideo = (index: number) => {
    setForm((prev: any) => ({
      ...prev,
      videos: prev.videos.filter((_: any, i: number) => i !== index)
    }))
  }

  const updateVideo = (index: number, field: string, value: string) => {
    setForm((prev: any) => ({
      ...prev,
      videos: prev.videos.map((video: any, i: number) => 
        i === index ? { ...video, [field]: value } : video
      )
    }))
  }

  const addFeature = () => {
    const newFeature = {
      title: "新特色",
      description: "特色描述",
      icon: "⭐"
    }
    setForm((prev: any) => ({
      ...prev,
      features: [...(prev.features || []), newFeature]
    }))
  }

  const removeFeature = (index: number) => {
    setForm((prev: any) => ({
      ...prev,
      features: prev.features.filter((_: any, i: number) => i !== index)
    }))
  }

  const updateFeature = (index: number, field: string, value: string) => {
    setForm((prev: any) => ({
      ...prev,
      features: prev.features.map((feature: any, i: number) => 
        i === index ? { ...feature, [field]: value } : feature
      )
    }))
  }


  // 团员管理功能
  const addMember = () => {
    const newMember = {
      id: Date.now(),
      name: "新团员",
      title: "职位",
      bio: "个人简介",
      photo: "",
      isActive: true
    }
    setForm((prev: any) => ({
      ...prev,
      members: [...(prev.members || []), newMember]
    }))
  }

  const removeMember = (index: number) => {
    setForm((prev: any) => ({
      ...prev,
      members: prev.members.filter((_: any, i: number) => i !== index)
    }))
  }

  const updateMember = (index: number, field: string, value: string | boolean) => {
    setForm((prev: any) => ({
      ...prev,
      members: prev.members.map((member: any, i: number) => 
        i === index ? { ...member, [field]: value } : member
      )
    }))
  }

  // 合作单位管理功能
  const addPartner = () => {
    const newPartner = {
      id: Date.now(),
      name: "新合作单位",
      logo: "",
      description: "合作描述",
      website: "",
      isActive: true
    }
    setForm((prev: any) => ({
      ...prev,
      partnerList: [...(prev.partnerList || []), newPartner]
    }))
  }

  const removePartner = (index: number) => {
    setForm((prev: any) => ({
      ...prev,
      partnerList: prev.partnerList.filter((_: any, i: number) => i !== index)
    }))
  }

  const updatePartner = (index: number, field: string, value: string | boolean) => {
    setForm((prev: any) => ({
      ...prev,
      partnerList: prev.partnerList.map((partner: any, i: number) => 
        i === index ? { ...partner, [field]: value } : partner
      )
    }))
  }

  // 操作历史管理
  const addToHistory = (action: string, data: any) => {
    const historyItem = {
      id: Date.now(),
      action,
      data,
      timestamp: new Date().toISOString(),
      type: 'action'
    }
    setForm((prev: any) => ({
      ...prev,
      operationHistory: {
        ...prev.operationHistory,
        actions: [historyItem, ...(prev.operationHistory?.actions || []).slice(0, 49)]
      }
    }))
  }

  // 回收站功能
  const moveToRecycleBin = (item: any, type: 'members' | 'partners') => {
    const recycleItem = {
      ...item,
      deletedAt: new Date().toISOString(),
      originalType: type
    }
    setForm((prev: any) => ({
      ...prev,
      recycleBin: {
        ...prev.recycleBin,
        [type]: [...(prev.recycleBin?.[type] || []), recycleItem]
      }
    }))
    addToHistory(`删除${type === 'members' ? '团员' : '合作单位'}`, item)
  }

  const restoreFromRecycleBin = (item: any, type: 'members' | 'partners') => {
    setForm((prev: any) => ({
      ...prev,
      recycleBin: {
        ...prev.recycleBin,
        [type]: prev.recycleBin?.[type]?.filter((i: any) => i.id !== item.id) || []
      }
    }))
    addToHistory(`恢复${type === 'members' ? '团员' : '合作单位'}`, item)
  }

  const permanentlyDelete = (item: any, type: 'members' | 'partners') => {
    setForm((prev: any) => ({
      ...prev,
      recycleBin: {
        ...prev.recycleBin,
        [type]: prev.recycleBin?.[type]?.filter((i: any) => i.id !== item.id) || []
      }
    }))
    addToHistory(`永久删除${type === 'members' ? '团员' : '合作单位'}`, item)
  }

  // 拖拽排序功能
  const moveItem = (list: any[], fromIndex: number, toIndex: number) => {
    const newList = [...list]
    const [movedItem] = newList.splice(fromIndex, 1)
    newList.splice(toIndex, 0, movedItem)
    return newList
  }

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString())
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, targetIndex: number, listType: 'members' | 'partners') => {
    e.preventDefault()
    const fromIndex = parseInt(e.dataTransfer.getData('text/plain'))
    if (fromIndex === targetIndex) return

    setForm((prev: any) => {
      const listKey = listType === 'members' ? 'members' : 'partnerList'
      const newList = moveItem(prev[listKey] || [], fromIndex, targetIndex)
      return {
        ...prev,
        [listKey]: newList
      }
    })
    addToHistory(`重新排序${listType === 'members' ? '团员' : '合作单位'}`, { fromIndex, toIndex: targetIndex })
  }

  // 批量操作功能
  const [selectedItems, setSelectedItems] = useState<number[]>([])
  
  const toggleItemSelection = (index: number) => {
    setSelectedItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    )
  }

  const selectAll = (listLength: number) => {
    setSelectedItems(Array.from({ length: listLength }, (_, i) => i))
  }

  const clearSelection = () => {
    setSelectedItems([])
  }

  const batchToggleActive = (listType: 'members' | 'partners', isActive: boolean) => {
    const listKey = listType === 'members' ? 'members' : 'partnerList'
    setForm((prev: any) => ({
      ...prev,
      [listKey]: prev[listKey]?.map((item: any, index: number) => 
        selectedItems.includes(index) ? { ...item, isActive } : item
      ) || []
    }))
    addToHistory(`批量${isActive ? '上架' : '下架'}${listType === 'members' ? '团员' : '合作单位'}`, { count: selectedItems.length })
    clearSelection()
  }

  const batchDelete = (listType: 'members' | 'partners') => {
    const listKey = listType === 'members' ? 'members' : 'partnerList'
    const itemsToDelete = form[listKey]?.filter((_: any, index: number) => selectedItems.includes(index)) || []
    
    itemsToDelete.forEach((item: any) => {
      moveToRecycleBin(item, listType)
    })
    
    setForm((prev: any) => ({
      ...prev,
      [listKey]: prev[listKey]?.filter((_: any, index: number) => !selectedItems.includes(index)) || []
    }))
    clearSelection()
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl shadow p-4 space-y-4">
        <h3 className="text-sm font-semibold text-slate-600">可编辑内容</h3>
        {/* 首页公告 */}
        {sectionKey === "homepage.announcements" && (
          <>
            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-900 mb-3">首页公告</h4>
              {Array.isArray(form.announcements) ? form.announcements.map((item: any, index: number) => (
                <div key={index} className="border rounded-lg p-4 mb-3 bg-gray-50">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <input className="border rounded px-3 py-2" placeholder="标题" value={item.title || ""} onChange={(e) => {
                      const announcements = Array.isArray(form.announcements) ? form.announcements : []
                      setForm({ ...form, announcements: announcements.map((x: any, i: number) => i === index ? { ...x, title: e.target.value } : x) })
                    }} />
                    <input className="border rounded px-3 py-2" placeholder="日期" value={item.date || ""} onChange={(e) => {
                      const announcements = Array.isArray(form.announcements) ? form.announcements : []
                      setForm({ ...form, announcements: announcements.map((x: any, i: number) => i === index ? { ...x, date: e.target.value } : x) })
                    }} />
                    <input className="border rounded px-3 py-2" placeholder="标签" value={item.tag || ""} onChange={(e) => {
                      const announcements = Array.isArray(form.announcements) ? form.announcements : []
                      setForm({ ...form, announcements: announcements.map((x: any, i: number) => i === index ? { ...x, tag: e.target.value } : x) })
                    }} />
                    <div className="col-span-2">
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="border rounded px-3 py-2 w-full" 
                        onChange={(e) => handleFile(e, `announcements.${index}.image`)}
                      />
                      {item.image && (
                        <div className="mt-2">
                          <img src={item.image} alt="预览" className="w-20 h-20 object-cover rounded" />
                          <span className="text-xs text-gray-500 ml-2">当前图片</span>
                        </div>
                      )}
                    </div>
                    <textarea className="col-span-2 border rounded px-3 py-2" placeholder="简介" value={item.summary || ""} onChange={(e) => {
                      const announcements = Array.isArray(form.announcements) ? form.announcements : []
                      setForm({ ...form, announcements: announcements.map((x: any, i: number) => i === index ? { ...x, summary: e.target.value } : x) })
                    }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="flex items-center text-sm">
                      <input type="checkbox" className="mr-2" checked={item.isActive !== false} onChange={(e) => {
                        const announcements = Array.isArray(form.announcements) ? form.announcements : []
                        setForm({ ...form, announcements: announcements.map((x: any, i: number) => i === index ? { ...x, isActive: e.target.checked } : x) })
                      }} />
                      上架
                    </label>
                    <div className="flex gap-2">
                      <button className="px-2 py-1 bg-red-500 text-white rounded text-sm" onClick={() => {
                        const announcements = Array.isArray(form.announcements) ? form.announcements : []
                        setForm({ ...form, announcements: announcements.filter((_: any, i: number) => i !== index) })
                      }}>删除</button>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="text-center py-4 text-gray-500">
                  <p>数据格式错误，正在修复...</p>
                </div>
              )}
              <button onClick={() => {
                const announcements = Array.isArray(form.announcements) ? form.announcements : []
                setForm({ ...form, announcements: [...announcements, { id: Date.now(), title: "新公告", date: "", tag: "演出公告", image: "", summary: "", isActive: true }] })
              }} className="w-full py-2 border-2 border-dashed border-gray-300 rounded text-gray-600 hover:border-gray-400">+ 添加公告</button>
            </div>
          </>
        )}


        {/* 乐团介绍 - 角色分组 */}
        {sectionKey === "about.roles" && (
          <>
            <div className="border-t pt-4 space-y-6">
              <h4 className="font-medium text-gray-900">角色分组管理</h4>
              {(["director","conductor","principals"] as const).map((groupKey) => (
                <div key={groupKey} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="font-medium text-gray-800">{groupKey === "director" ? "乐团艺术总监" : groupKey === "conductor" ? "常任指挥" : "各声部首席"}</h5>
                    <button className="px-2 py-1 bg-slate-700 text-white rounded text-sm" onClick={() => setForm({ ...form, [groupKey]: [...(form[groupKey] || []), { id: Date.now(), name: "新成员", title: "", section: "", bio: "", photo: "", photoPosition: "center center", isActive: true }] })}>添加</button>
                  </div>
                  {(form[groupKey] || []).map((person: any, index: number) => (
                    <div key={index} className="border rounded p-3 mb-3 bg-gray-50">
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <input className="border rounded px-3 py-2" placeholder="姓名" value={person.name || ""} onChange={(e) => setForm({ ...form, [groupKey]: form[groupKey].map((x: any, i: number) => i === index ? { ...x, name: e.target.value } : x) })} />
                        <input className="border rounded px-3 py-2" placeholder="头衔/职位" value={person.title || ""} onChange={(e) => setForm({ ...form, [groupKey]: form[groupKey].map((x: any, i: number) => i === index ? { ...x, title: e.target.value } : x) })} />
                        <input className="border rounded px-3 py-2" placeholder="声部(首席)" value={person.section || ""} onChange={(e) => setForm({ ...form, [groupKey]: form[groupKey].map((x: any, i: number) => i === index ? { ...x, section: e.target.value } : x) })} />
                        <div className="flex gap-2">
                          <div className="flex-1 relative">
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="w-full border rounded px-3 py-2" 
                              onChange={(e) => handleFile(e, `${groupKey}.${index}.photo`)}
                              disabled={uploadingFiles.has(`${groupKey}.${index}.photo`)}
                            />
                            {uploadingFiles.has(`${groupKey}.${index}.photo`) && (
                              <div className="absolute inset-0 bg-blue-100 bg-opacity-50 flex items-center justify-center rounded">
                                <span className="text-blue-600 text-sm">上传中...</span>
                              </div>
                            )}
                          </div>
                          {person.photo && (
                            <button
                              type="button"
                              onClick={() => openPositioningTool(
                                person.photo,
                                person.photoPosition || 'center center',
                                (position) => setForm({ ...form, [groupKey]: form[groupKey].map((x: any, i: number) => i === index ? { ...x, photoPosition: position } : x) })
                              )}
                              className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm"
                            >
                              🎯 定位
                            </button>
                          )}
                        </div>
                        <div className="col-span-2 flex gap-2">
                          <input className="flex-1 border rounded px-3 py-2" placeholder="照片定位，例如: center center / 50% 40%" value={person.photoPosition || "center center"} onChange={(e) => setForm({ ...form, [groupKey]: form[groupKey].map((x: any, i: number) => i === index ? { ...x, photoPosition: e.target.value } : x) })} />
                          {person.photo && (
                            <button
                              type="button"
                              onClick={() => openPositioningTool(
                                person.photo,
                                person.photoPosition || 'center center',
                                (position) => setForm({ ...form, [groupKey]: form[groupKey].map((x: any, i: number) => i === index ? { ...x, photoPosition: position } : x) })
                              )}
                              className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm"
                            >
                              🎯 定位
                            </button>
                          )}
                        </div>
                        <textarea className="col-span-2 border rounded px-3 py-2" placeholder="简介" value={person.bio || ""} onChange={(e) => setForm({ ...form, [groupKey]: form[groupKey].map((x: any, i: number) => i === index ? { ...x, bio: e.target.value } : x) })} />
                      </div>
                      
                      {/* 图片预览 */}
                      {person.photo && (
                        <div className="mb-3">
                          <p className="text-sm text-gray-600 mb-2">头像预览:</p>
                          <div className="relative w-32 h-32 border rounded-lg overflow-hidden">
                            <img 
                              src={person.photo} 
                              alt={person.name || "头像"} 
                              className="w-full h-full object-cover"
                              style={{ objectPosition: person.photoPosition || 'center center' }}
                            />
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <label className="flex items-center text-sm">
                          <input type="checkbox" className="mr-2" checked={person.isActive !== false} onChange={(e) => setForm({ ...form, [groupKey]: form[groupKey].map((x: any, i: number) => i === index ? { ...x, isActive: e.target.checked } : x) })} />
                          上架
                        </label>
                        <button className="px-2 py-1 bg-red-500 text-white rounded text-sm" onClick={() => setForm({ ...form, [groupKey]: form[groupKey].filter((_: any, i: number) => i !== index) })}>删除</button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}

        {/* 演出公告 - 本季音乐会 */}
        {sectionKey === "concerts.currentSeason" && (
          <>
            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-900 mb-3">本季音乐会</h4>
              {(form.currentSeason || []).map((item: any, index: number) => (
                <div key={index} className="border rounded-lg p-4 mb-3 bg-gray-50">
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    <input className="border rounded px-3 py-2" placeholder="标题" value={item.title || ""} onChange={(e) => setForm({ ...form, currentSeason: (form.currentSeason || []).map((x: any, i: number) => i === index ? { ...x, title: e.target.value } : x) })} />
                    <input className="border rounded px-3 py-2" placeholder="日期" value={item.date || ""} onChange={(e) => setForm({ ...form, currentSeason: (form.currentSeason || []).map((x: any, i: number) => i === index ? { ...x, date: e.target.value } : x) })} />
                    <input className="border rounded px-3 py-2" placeholder="场地" value={item.location || ""} onChange={(e) => setForm({ ...form, currentSeason: (form.currentSeason || []).map((x: any, i: number) => i === index ? { ...x, location: e.target.value } : x) })} />
                    <div className="col-span-3">
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="border rounded px-3 py-2 w-full" 
                        onChange={(e) => handleFile(e, `currentSeason.${index}.cover`)}
                      />
                      {item.cover && (
                        <div className="mt-2">
                          <img src={item.cover} alt="预览" className="w-20 h-20 object-cover rounded" />
                          <span className="text-xs text-gray-500 ml-2">当前封面</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="flex items-center text-sm">
                      <input type="checkbox" className="mr-2" checked={item.isActive !== false} onChange={(e) => setForm({ ...form, currentSeason: (form.currentSeason || []).map((x: any, i: number) => i === index ? { ...x, isActive: e.target.checked } : x) })} />
                      上架
                    </label>
                    <div className="flex gap-2">
                      <button className="px-2 py-1 bg-yellow-600 text-white rounded text-sm" onClick={() => setForm({ ...form, past: [...(form.past || []), { ...item }], currentSeason: (form.currentSeason || []).filter((_: any, i: number) => i !== index) })}>移至往期</button>
                      <button className="px-2 py-1 bg-red-500 text-white rounded text-sm" onClick={() => setForm({ ...form, currentSeason: (form.currentSeason || []).filter((_: any, i: number) => i !== index) })}>删除</button>
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={() => setForm({ ...form, currentSeason: [...(form.currentSeason || []), { id: Date.now(), title: "新音乐会", date: "", location: "", cover: "", isActive: true }] })} className="w-full py-2 border-2 border-dashed border-gray-300 rounded text-gray-600 hover:border-gray-400">+ 添加音乐会</button>
            </div>
          </>
        )}

        {/* 演出公告 - 往期音乐会 */}
        {sectionKey === "concerts.past" && (
          <>
            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-900 mb-3">往期音乐会</h4>
              {(form.past || []).map((item: any, index: number) => (
                <div key={index} className="border rounded-lg p-4 mb-3 bg-gray-50">
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    <input className="border rounded px-3 py-2" placeholder="标题" value={item.title || ""} onChange={(e) => setForm({ ...form, past: (form.past || []).map((x: any, i: number) => i === index ? { ...x, title: e.target.value } : x) })} />
                    <input className="border rounded px-3 py-2" placeholder="日期" value={item.date || ""} onChange={(e) => setForm({ ...form, past: (form.past || []).map((x: any, i: number) => i === index ? { ...x, date: e.target.value } : x) })} />
                    <input className="border rounded px-3 py-2" placeholder="场地" value={item.location || ""} onChange={(e) => setForm({ ...form, past: (form.past || []).map((x: any, i: number) => i === index ? { ...x, location: e.target.value } : x) })} />
                    <div className="col-span-3">
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="border rounded px-3 py-2 w-full" 
                        onChange={(e) => handleFile(e, `past.${index}.cover`)}
                      />
                      {item.cover && (
                        <div className="mt-2">
                          <img src={item.cover} alt="预览" className="w-20 h-20 object-cover rounded" />
                          <span className="text-xs text-gray-500 ml-2">当前封面</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="flex items-center text-sm">
                      <input type="checkbox" className="mr-2" checked={item.isActive !== false} onChange={(e) => setForm({ ...form, past: (form.past || []).map((x: any, i: number) => i === index ? { ...x, isActive: e.target.checked } : x) })} />
                      上架
                    </label>
                    <div className="flex gap-2">
                      <button className="px-2 py-1 bg-emerald-600 text-white rounded text-sm" onClick={() => setForm({ ...form, currentSeason: [...(form.currentSeason || []), { ...item }], past: (form.past || []).filter((_: any, i: number) => i !== index) })}>移至本季</button>
                      <button className="px-2 py-1 bg-red-500 text-white rounded text-sm" onClick={() => setForm({ ...form, past: (form.past || []).filter((_: any, i: number) => i !== index) })}>删除</button>
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={() => setForm({ ...form, past: [...(form.past || []), { id: Date.now(), title: "往期音乐会", date: "", location: "", cover: "", isActive: true }] })} className="w-full py-2 border-2 border-dashed border-gray-300 rounded text-gray-600 hover:border-gray-400">+ 添加往期音乐会</button>
            </div>
          </>
        )}

        {/* 菜单栏背景 */}
        {sectionKey === "navbar" && (
          <>
            <div>
              <label className="block text-sm text-slate-600 mb-1">菜单栏背景图 (jpg/png)</label>
              <input type="file" accept="image/*" onChange={(e) => handleFile(e, "backgroundImage")} />
            </div>
          </>
        )}

        {/* 首页内容编辑 */}
        {sectionKey === "homepage" && (
          <>
            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-900 mb-3">视频轮播管理</h4>
              {form.videos?.map((video: any, index: number) => (
                <div key={index} className="border rounded-lg p-3 mb-3 bg-gray-50">
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <input
                      type="text"
                      placeholder="视频标题"
                      value={video.title}
                      onChange={(e) => updateVideo(index, "title", e.target.value)}
                      className="w-full border rounded px-2 py-1 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="视频描述"
                      value={video.description}
                      onChange={(e) => updateVideo(index, "description", e.target.value)}
                      className="w-full border rounded px-2 py-1 text-sm"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="file"
                      accept="video/mp4"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          upload(file).then(url => updateVideo(index, "url", url))
                        }
                      }}
                      className="flex-1 text-sm"
                    />
                    <button
                      onClick={() => removeVideo(index)}
                      className="px-2 py-1 bg-red-500 text-white rounded text-sm"
                    >
                      删除
                    </button>
                  </div>
                </div>
              ))}
              <button
                onClick={addVideo}
                className="w-full py-2 border-2 border-dashed border-gray-300 rounded text-gray-600 hover:border-gray-400"
              >
                + 添加视频 (最多6个)
              </button>
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-1">欢迎标题</label>
              <input className="w-full border rounded px-3 py-2" value={form.welcomeTitle || ""} onChange={(e) => setForm({ ...form, welcomeTitle: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">介绍文本</label>
              <textarea className="w-full border rounded px-3 py-2 h-32" value={form.introText || ""} onChange={(e) => setForm({ ...form, introText: e.target.value })} />
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-900 mb-3">特色管理</h4>
              {form.features?.map((feature: any, index: number) => (
                <div key={index} className="border rounded-lg p-3 mb-3 bg-gray-50">
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="图标"
                      value={feature.icon}
                      onChange={(e) => updateFeature(index, "icon", e.target.value)}
                      className="w-full border rounded px-2 py-1 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="标题"
                      value={feature.title}
                      onChange={(e) => updateFeature(index, "title", e.target.value)}
                      className="w-full border rounded px-2 py-1 text-sm"
                    />
                    <button
                      onClick={() => removeFeature(index)}
                      className="px-2 py-1 bg-red-500 text-white rounded text-sm"
                    >
                      删除
                    </button>
                  </div>
                  <textarea
                    placeholder="描述"
                    value={feature.description}
                    onChange={(e) => updateFeature(index, "description", e.target.value)}
                    className="w-full border rounded px-2 py-1 text-sm mt-2"
                  />
                </div>
              ))}
              <button
                onClick={addFeature}
                className="w-full py-2 border-2 border-dashed border-gray-300 rounded text-gray-600 hover:border-gray-400"
              >
                + 添加特色
              </button>
            </div>
          </>
        )}

        {/* 乐团介绍页面 */}
        {sectionKey === "about" && (
          <>
            <div className="space-y-6">
              <h4 className="font-medium text-gray-900">乐团介绍页面设置</h4>
              
              {/* 页面基本信息 */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <h5 className="font-medium text-gray-800 mb-3">页面基本信息</h5>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-slate-600 mb-1">背景图片 (jpg/png)</label>
                    <input type="file" accept="image/*" onChange={(e) => handleFile(e, "heroImage")} />
                    {form.heroImage && (
                      <div className="mt-2">
                        <img src={form.heroImage} alt="预览" className="w-32 h-20 object-cover rounded" />
                        <span className="text-xs text-gray-500 ml-2">当前背景</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm text-slate-600 mb-1">页面标题</label>
                    <input className="w-full border rounded px-3 py-2" value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="乐团介绍" />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">页面描述</label>
                    <textarea className="w-full border rounded px-3 py-2 h-24" value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="温州城交交响乐团，让交响乐在温州扎根" />
                  </div>
                </div>
              </div>

              {/* 乐团简介 */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <h5 className="font-medium text-gray-800 mb-3">乐团简介</h5>
                <div>
                  <label className="block text-slate-600 mb-1">简介内容</label>
                  <textarea className="w-full border rounded px-3 py-2 h-32" value={form.about || ""} onChange={(e) => setForm({ ...form, about: e.target.value })} placeholder="请输入乐团简介内容..." />
                </div>
              </div>

              {/* 乐团成员管理 */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <div className="flex items-center justify-between mb-3">
                  <h5 className="font-medium text-gray-800">乐团成员管理</h5>
                  <button 
                    onClick={() => setForm({ ...form, members: [...(form.members || []), { id: Date.now(), name: "新成员", title: "", bio: "", photo: "", isActive: true }] })}
                    className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
                  >
                    + 添加成员
                  </button>
                </div>
                
                {(form.members || []).map((member: any, index: number) => (
                  <div key={member.id || index} className="border rounded p-3 mb-3 bg-white">
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <input className="border rounded px-3 py-2" placeholder="姓名" value={member.name || ""} onChange={(e) => setForm({ ...form, members: (form.members || []).map((x: any, i: number) => i === index ? { ...x, name: e.target.value } : x) })} />
                      <input className="border rounded px-3 py-2" placeholder="职位/声部" value={member.title || ""} onChange={(e) => setForm({ ...form, members: (form.members || []).map((x: any, i: number) => i === index ? { ...x, title: e.target.value } : x) })} />
                      <div className="col-span-2">
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="border rounded px-3 py-2 w-full" 
                          onChange={(e) => handleFile(e, `members.${index}.photo`)}
                        />
                        {member.photo && (
                          <div className="mt-2">
                            <img src={member.photo} alt="预览" className="w-20 h-20 object-cover rounded" />
                            <span className="text-xs text-gray-500 ml-2">当前照片</span>
                          </div>
                        )}
                      </div>
                      <textarea className="col-span-2 border rounded px-3 py-2" placeholder="个人简介" value={member.bio || ""} onChange={(e) => setForm({ ...form, members: (form.members || []).map((x: any, i: number) => i === index ? { ...x, bio: e.target.value } : x) })} />
                    </div>
                    <div className="flex items-center justify-between">
                      <label className="flex items-center text-sm">
                        <input type="checkbox" className="mr-2" checked={member.isActive !== false} onChange={(e) => setForm({ ...form, members: (form.members || []).map((x: any, i: number) => i === index ? { ...x, isActive: e.target.checked } : x) })} />
                        显示
                      </label>
                      <button className="px-2 py-1 bg-red-500 text-white rounded text-sm" onClick={() => setForm({ ...form, members: (form.members || []).filter((_: any, i: number) => i !== index) })}>删除</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* 合作单位页面 */}
        {sectionKey === "partners" && (
          <>
            <div>
              <label className="block text-sm text-slate-600 mb-1">背景图片 (jpg/png)</label>
              <input type="file" accept="image/*" onChange={(e) => handleFile(e, "heroImage")} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">页面标题</label>
              <input className="w-full border rounded px-3 py-2" value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">描述</label>
              <textarea className="w-full border rounded px-3 py-2 h-32" value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-medium text-gray-900">合作单位管理</h4>
                {form.partnerList?.length > 0 && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => selectAll(form.partnerList.length)}
                      className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
                    >
                      全选
                    </button>
                    <button
                      onClick={clearSelection}
                      className="px-3 py-1 bg-gray-500 text-white rounded text-sm"
                    >
                      取消选择
                    </button>
                    {selectedItems.length > 0 && (
                      <>
                        <button
                          onClick={() => batchToggleActive('partners', true)}
                          className="px-3 py-1 bg-green-500 text-white rounded text-sm"
                        >
                          批量上架
                        </button>
                        <button
                          onClick={() => batchToggleActive('partners', false)}
                          className="px-3 py-1 bg-yellow-500 text-white rounded text-sm"
                        >
                          批量下架
                        </button>
                        <button
                          onClick={() => batchDelete('partners')}
                          className="px-3 py-1 bg-red-500 text-white rounded text-sm"
                        >
                          批量删除
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
              {form.partnerList?.map((partner: any, index: number) => (
                <div 
                  key={index} 
                  className="border rounded-lg p-4 mb-3 bg-gray-50 cursor-move hover:shadow-md transition-shadow"
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, index, 'partners')}
                >
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(index)}
                        onChange={() => toggleItemSelection(index)}
                        className="mr-2"
                      />
                      <span className="text-gray-400">⋮⋮</span>
                      <h5 className="font-medium text-gray-900">合作单位 #{index + 1}</h5>
                    </div>
                    <div className="flex gap-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={partner.isActive}
                          onChange={(e) => updatePartner(index, "isActive", e.target.checked)}
                          className="mr-2"
                        />
                        显示
                      </label>
                    <button
                      onClick={() => moveToRecycleBin(partner, 'partners')}
                      className="px-2 py-1 bg-red-500 text-white rounded text-sm"
                    >
                      删除
                    </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <input
                      type="text"
                      placeholder="单位名称"
                      value={partner.name}
                      onChange={(e) => updatePartner(index, "name", e.target.value)}
                      className="w-full border rounded px-2 py-1 text-sm"
                    />
                    <input
                      type="url"
                      placeholder="官网链接 (选填)"
                      value={partner.website}
                      onChange={(e) => updatePartner(index, "website", e.target.value)}
                      className="w-full border rounded px-2 py-1 text-sm"
                    />
                  </div>
                  
                  <div className="mb-3">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          upload(file).then(url => updatePartner(index, "logo", url))
                        }
                      }}
                      className="w-full text-sm"
                    />
                  </div>
                  
                  <textarea
                    placeholder="合作描述"
                    value={partner.description}
                    onChange={(e) => updatePartner(index, "description", e.target.value)}
                    className="w-full border rounded px-2 py-1 text-sm h-20"
                  />
                </div>
              ))}
              <button
                onClick={addPartner}
                className="w-full py-2 border-2 border-dashed border-gray-300 rounded text-gray-600 hover:border-gray-400"
              >
                + 添加合作单位
              </button>
            </div>
          </>
        )}

        {/* 学院页面 */}
        {sectionKey === "academy" && (
          <>
            <div>
              <label className="block text-sm text-slate-600 mb-1">背景图片 (jpg/png)</label>
              <input type="file" accept="image/*" onChange={(e) => handleFile(e, "backgroundImage")} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">学院标题</label>
              <input className="w-full border rounded px-3 py-2" value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">学院描述</label>
              <textarea className="w-full border rounded px-3 py-2 h-32" value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">介绍文本</label>
              <textarea className="w-full border rounded px-3 py-2 h-32" value={form.introText || ""} onChange={(e) => setForm({ ...form, introText: e.target.value })} />
            </div>
          </>
        )}


        {/* 回收站 */}
        {sectionKey === "recycleBin" && (
          <>
            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-900 mb-3">回收站</h4>
              

              {/* 团员回收站 */}
              {form.recycleBin?.members?.length > 0 && (
                <div className="mb-6">
                  <h5 className="font-medium text-gray-800 mb-2">团员 ({form.recycleBin.members.length})</h5>
                  {form.recycleBin.members.map((member: any, index: number) => (
                    <div key={index} className="border rounded-lg p-3 mb-3 bg-gray-50">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-medium">{member.name}</span>
                          <span className="text-sm text-gray-500 ml-2">({member.title})</span>
                          <span className="text-xs text-gray-400 ml-2">
                            删除于: {new Date(member.deletedAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => restoreFromRecycleBin(member, 'members')}
                            className="px-2 py-1 bg-green-500 text-white rounded text-sm"
                          >
                            恢复
                          </button>
                          <button
                            onClick={() => permanentlyDelete(member, 'members')}
                            className="px-2 py-1 bg-red-600 text-white rounded text-sm"
                          >
                            永久删除
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 合作单位回收站 */}
              {form.recycleBin?.partners?.length > 0 && (
                <div className="mb-6">
                  <h5 className="font-medium text-gray-800 mb-2">合作单位 ({form.recycleBin.partners.length})</h5>
                  {form.recycleBin.partners.map((partner: any, index: number) => (
                    <div key={index} className="border rounded-lg p-3 mb-3 bg-gray-50">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-medium">{partner.name}</span>
                          <span className="text-xs text-gray-400 ml-2">
                            删除于: {new Date(partner.deletedAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => restoreFromRecycleBin(partner, 'partners')}
                            className="px-2 py-1 bg-green-500 text-white rounded text-sm"
                          >
                            恢复
                          </button>
                          <button
                            onClick={() => permanentlyDelete(partner, 'partners')}
                            className="px-2 py-1 bg-red-600 text-white rounded text-sm"
                          >
                            永久删除
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {(!form.recycleBin?.members?.length && !form.recycleBin?.partners?.length) && (
                <div className="text-center text-gray-500 py-8">
                  回收站为空
                </div>
              )}
            </div>
          </>
        )}

        {/* 操作历史 */}
        {sectionKey === "history" && (
          <>
            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-900 mb-3">操作历史</h4>
              {form.operationHistory?.actions?.length > 0 ? (
                <div className="space-y-2">
                  {form.operationHistory.actions.slice(0, 20).map((action: any, index: number) => (
                    <div key={index} className="border rounded-lg p-3 bg-gray-50">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-medium">{action.action}</span>
                          <span className="text-xs text-gray-400 ml-2">
                            {new Date(action.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            // 这里可以实现撤销功能
                            setToast("撤销功能开发中...")
                          }}
                          className="px-2 py-1 bg-blue-500 text-white rounded text-sm"
                        >
                          撤销
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  compact
                  title="暂无操作历史"
                  description="内容变更记录将显示在这里。"
                  icon={<History className="h-6 w-6" aria-hidden="true" />}
                />
              )}
            </div>
          </>
        )}


        {/* 联系我们 */}
        {sectionKey === "contact" && (
          <div className="space-y-4 border-t pt-4">
            <input
              type="text"
              placeholder="页面标题"
              value={form.title || ""}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
            <textarea
              placeholder="页面描述"
              value={form.description || ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border rounded px-3 py-2 h-20"
            />
            <input
              type="text"
              placeholder="电话"
              value={form.phone || ""}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
            <input
              type="email"
              placeholder="邮箱"
              value={form.email || ""}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="地址"
              value={form.address || ""}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        )}

        {/* 媒体库 */}
        {sectionKey === "media" && (
          <div className="space-y-4 border-t pt-4">
            <input
              type="text"
              placeholder="页面标题"
              value={form.title || ""}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
            <textarea
              placeholder="页面描述"
              value={form.description || ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border rounded px-3 py-2 h-20"
            />
            <p className="text-sm text-slate-500">
              视频与图片列表请在 JSON 中维护 featuredVideos / featuredPhotos 数组，或通过批量导入更新。
            </p>
            <textarea
              value={JSON.stringify(form, null, 2)}
              onChange={(e) => {
                try {
                  setForm(JSON.parse(e.target.value))
                } catch {
                  // ignore invalid JSON while typing
                }
              }}
              className="w-full border rounded px-3 py-2 h-64 font-mono text-xs"
            />
          </div>
        )}

        {/* SEO */}
        {sectionKey === "seo" && (
          <div className="space-y-4 border-t pt-4">
            <input
              type="text"
              placeholder="默认标题"
              value={form.defaultTitle || ""}
              onChange={(e) => setForm({ ...form, defaultTitle: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
            <textarea
              placeholder="默认描述"
              value={form.defaultDescription || ""}
              onChange={(e) => setForm({ ...form, defaultDescription: e.target.value })}
              className="w-full border rounded px-3 py-2 h-24"
            />
            <input
              type="text"
              placeholder="关键词（逗号分隔）"
              value={Array.isArray(form.keywords) ? form.keywords.join(", ") : ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  keywords: e.target.value.split(",").map((k) => k.trim()).filter(Boolean),
                })
              }
              className="w-full border rounded px-3 py-2"
            />
          </div>
        )}

        {/* 团员管理 */}
        {sectionKey === "members" && (
          <>
            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-medium text-gray-900">团员信息管理</h4>
                {form.members?.length > 0 && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => selectAll(form.members.length)}
                      className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
                    >
                      全选
                    </button>
                    <button
                      onClick={clearSelection}
                      className="px-3 py-1 bg-gray-500 text-white rounded text-sm"
                    >
                      取消选择
                    </button>
                    {selectedItems.length > 0 && (
                      <>
                        <button
                          onClick={() => batchToggleActive('members', true)}
                          className="px-3 py-1 bg-green-500 text-white rounded text-sm"
                        >
                          批量上架
                        </button>
                        <button
                          onClick={() => batchToggleActive('members', false)}
                          className="px-3 py-1 bg-yellow-500 text-white rounded text-sm"
                        >
                          批量下架
                        </button>
                        <button
                          onClick={() => batchDelete('members')}
                          className="px-3 py-1 bg-red-500 text-white rounded text-sm"
                        >
                          批量删除
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
              {form.members?.map((member: any, index: number) => (
                <div 
                  key={index} 
                  className="border rounded-lg p-4 mb-3 bg-gray-50 cursor-move hover:shadow-md transition-shadow"
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, index, 'members')}
                >
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(index)}
                        onChange={() => toggleItemSelection(index)}
                        className="mr-2"
                      />
                      <span className="text-gray-400">⋮⋮</span>
                      <h5 className="font-medium text-gray-900">团员 #{index + 1}</h5>
                    </div>
                    <div className="flex gap-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={member.isActive}
                          onChange={(e) => updateMember(index, "isActive", e.target.checked)}
                          className="mr-2"
                        />
                        显示
                      </label>
                    <button
                      onClick={() => moveToRecycleBin(member, 'members')}
                      className="px-2 py-1 bg-red-500 text-white rounded text-sm"
                    >
                      删除
                    </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <input
                      type="text"
                      placeholder="姓名"
                      value={member.name}
                      onChange={(e) => updateMember(index, "name", e.target.value)}
                      className="w-full border rounded px-2 py-1 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="职位"
                      value={member.title}
                      onChange={(e) => updateMember(index, "title", e.target.value)}
                      className="w-full border rounded px-2 py-1 text-sm"
                    />
                  </div>
                  
                  <div className="mb-3">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          upload(file).then(url => updateMember(index, "photo", url))
                        }
                      }}
                      className="w-full text-sm"
                    />
                  </div>
                  
                  <textarea
                    placeholder="个人简介"
                    value={member.bio}
                    onChange={(e) => updateMember(index, "bio", e.target.value)}
                    className="w-full border rounded px-2 py-1 text-sm h-20"
                  />
                </div>
              ))}
              <button
                onClick={addMember}
                className="w-full py-2 border-2 border-dashed border-gray-300 rounded text-gray-600 hover:border-gray-400"
              >
                + 添加团员
              </button>
            </div>
          </>
        )}

        <div className="pt-2">
          <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-50">
            {saving ? "保存中..." : "保存"}
          </button>
          {toast && <span className="ml-3 text-amber-700">{toast}</span>}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-4">
        <h3 className="text-sm font-semibold text-slate-600 mb-2">当前内容预览</h3>
        <Preview value={form} sectionKey={sectionKey} />
      </div>

      {/* 照片定位工具 */}
      {positioningTool.isOpen && (
        <PhotoPositioningTool
          imageUrl={positioningTool.imageUrl}
          currentPosition={positioningTool.currentPosition}
          onPositionChange={positioningTool.onSave}
          onClose={closePositioningTool}
        />
      )}
    </div>
  )
}

 