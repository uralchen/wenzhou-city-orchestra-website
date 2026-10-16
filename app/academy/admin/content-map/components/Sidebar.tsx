"use client"
import clsx from "clsx"

export default function Sidebar({ current, onChange }: { current: string; onChange: (k: any) => void }) {
  const items = [
    { key: "homepage", label: "首页", icon: "🏠" },
    { key: "homepage.announcements", label: "首页公告", icon: "📰" },
    { key: "navbar", label: "菜单栏背景", icon: "🖼️" },
    { key: "about", label: "乐团介绍", icon: "🎼" },
    { key: "about.roles", label: "角色分组", icon: "👑" },
    { key: "concerts.currentSeason", label: "本季音乐会（首页近期演出）", icon: "📅" },
    { key: "concerts.past", label: "往期音乐会", icon: "🗂️" },
    { key: "partners", label: "合作单位", icon: "🤝" },
    { key: "media", label: "媒体库", icon: "🎬" },
    { key: "contact", label: "联系我们", icon: "📞" },
    { key: "seo", label: "SEO 设置", icon: "🔍" },
    { key: "academy", label: "学院页", icon: "🎓" },
    { key: "members", label: "团员管理", icon: "👥" },
    { key: "recycleBin", label: "回收站", icon: "🗑️" },
    { key: "history", label: "操作历史", icon: "📜" },
  ]

  return (
    <aside className="bg-white rounded-xl shadow p-4">
      <h3 className="text-sm font-semibold text-slate-600 mb-3">页面导航</h3>
      <ul className="space-y-2">
        {items.map(item => (
          <li key={item.key}>
            <button
              className={clsx(
                "w-full text-left px-3 py-2 rounded-lg transition flex items-center space-x-2",
                current === item.key ? "bg-amber-100 text-amber-900" : "hover:bg-slate-50"
              )}
              onClick={() => onChange(item.key as any)}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}

 