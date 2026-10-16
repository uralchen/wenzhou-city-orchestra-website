"use client"
import { useEffect, useState } from "react"
import Sidebar from "./components/Sidebar"
import EditorPanel from "./components/EditorPanel"
import ImportModal from "@/components/ImportModal"
import { ErrorState, LoadingState } from "@/components/academy/states"

export default function ContentMapPage() {
  const [sectionKey, setSectionKey] = useState<
    | "homepage" | "homepage.announcements" | "homepage.recentConcerts"
    | "navbar"
    | "about" | "about.roles"
    | "concerts.currentSeason" | "concerts.past"
    | "partners" | "media" | "contact" | "seo" | "academy" | "studentPortal"
    | "staff" | "members"
    | "recycleBin" | "history"
  >("homepage")
  const [data, setData] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [importModalOpen, setImportModalOpen] = useState(false)

  const getImportType = () => {
    switch (sectionKey) {
      case 'homepage.announcements':
        return 'homepage_announcements'
      case 'about.roles':
        return 'about_roles'
      case 'concerts.currentSeason':
        return 'current_season'
      case 'concerts.past':
        return 'past_concerts'
      default:
        return 'content'
    }
  }

  const loadContentMap = async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const res = await fetch("/api/content-map", { cache: "no-store" })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        setLoadError(json.error?.message || "内容数据加载失败")
        setData({})
        return
      }
      const json = await res.json()
      setData(json.success ? json.data : json)
    } catch {
      setLoadError("网络异常，无法加载内容数据")
      setData({})
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadContentMap()
  }, [])

  const handleSave = async (updated: any) => {
    let next = { ...data }

    if (sectionKey.includes('.')) {
      const [parent, child] = sectionKey.split('.')
      next = {
        ...data,
        [parent]: {
          ...data[parent],
          [child]: updated
        }
      }
    } else {
      next = { ...data, [sectionKey]: updated }
    }

    setData(next)
    const res = await fetch("/api/content-map", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    })
    const json = await res.json()
    if (!res.ok || json.success === false) {
      throw new Error(json.error?.message || "保存失败")
    }
  }

  const sectionValue = sectionKey.includes('.')
    ? data?.[sectionKey.split('.')[0]]?.[sectionKey.split('.')[1]] || {}
    : data?.[sectionKey] || {}

  const isSectionEmpty =
    !loading &&
    !loadError &&
    sectionValue &&
    typeof sectionValue === 'object' &&
    !Array.isArray(sectionValue) &&
    Object.keys(sectionValue).length === 0

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Content</p>
            <h1 className="section-title mt-2 font-serif">网站内容管理中心</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              当前为即时发布：点击保存后公开页面将立即反映修改（无独立草稿发布流程）。上传媒体后请确认已关联到对应字段路径再保存。
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setImportModalOpen(true)}
              disabled={!!loadError}
              className="btn-academy flex items-center gap-2 disabled:opacity-50"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
              </svg>
              <span>批量导入</span>
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <Sidebar current={sectionKey} onChange={setSectionKey} />
          <div>
            {loading ? (
              <div className="portal-panel p-6">
                <LoadingState label="加载内容配置..." />
              </div>
            ) : loadError ? (
              <div className="portal-panel p-6">
                <ErrorState message={loadError} onRetry={loadContentMap} />
              </div>
            ) : (
              <>
                {isSectionEmpty && (
                  <div className="mb-4 border border-border bg-paper px-4 py-3 text-sm text-muted">
                    当前区块暂无已保存内容，可在下方编辑器中填写。
                  </div>
                )}
                <EditorPanel
                  sectionKey={sectionKey}
                  value={sectionValue}
                  onSave={handleSave}
                />
              </>
            )}
          </div>
        </div>

        <ImportModal
          open={importModalOpen}
          onClose={() => setImportModalOpen(false)}
          type={getImportType() as any}
        />
      </div>
    </div>
  )
}
