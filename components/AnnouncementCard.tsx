"use client"
import { useState } from "react"
import { ChevronDown } from "lucide-react"

export interface AnnouncementProps {
  id: number | string
  title: string
  content: string
  date: string
  createdAt: string
  category: "public" | "student"
  department?: string
  imageUrl?: string
  isRead?: boolean
  onMarkAsRead?: (id: number | string) => void
}

export default function AnnouncementCard({
  id,
  title,
  content,
  date,
  category,
  department,
  imageUrl,
  isRead = false,
  onMarkAsRead
}: AnnouncementProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleClick = () => {
    if (category === "student" && !isRead && onMarkAsRead) {
      onMarkAsRead(id)
    }
    setIsExpanded(!isExpanded)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (category === "public") {
    return (
      <article className="group overflow-hidden border border-border bg-paper transition-colors hover:border-ink/20">
        {imageUrl && (
          <div className="relative aspect-[16/10] overflow-hidden bg-border/40">
            <img
              src={imageUrl}
              alt={title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute bottom-3 left-3">
              <span className="bg-ink/85 px-2.5 py-1 text-xs font-medium tracking-wide text-paper">
                演出公告
              </span>
            </div>
          </div>
        )}

        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-serif text-lg font-semibold text-ink group-hover:text-navy">
              {title}
            </h3>
            <span className="shrink-0 text-xs uppercase tracking-wide text-muted">
              {formatDate(date)}
            </span>
          </div>

          {department && (
            <p className="mt-2 text-xs uppercase tracking-[0.12em] text-brass">{department}</p>
          )}

          <div className="mt-3 text-sm leading-relaxed text-muted">
            {isExpanded ? <p>{content}</p> : <p className="line-clamp-3">{content}</p>}
          </div>

          <button
            onClick={handleClick}
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brass hover:text-brass-dark"
          >
            {isExpanded ? '收起详情' : '查看详情'}
            <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </article>
    )
  }

  return (
    <article
      className={`border border-border bg-paper p-5 transition-colors hover:border-ink/20 ${
        isRead ? 'opacity-80' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {!isRead && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />}
            <h3 className={`font-serif text-lg font-semibold ${isRead ? 'text-muted' : 'text-ink'}`}>
              {title}
            </h3>
          </div>
          {department && (
            <p className="mt-2 text-xs uppercase tracking-[0.12em] text-muted">{department}</p>
          )}
        </div>
        <div className="shrink-0 text-right">
          <span className="text-xs uppercase tracking-wide text-muted">{formatDate(date)}</span>
          {!isRead && (
            <div className="mt-1 text-xs font-medium text-brass">未读</div>
          )}
        </div>
      </div>

      <div className="mt-3 text-sm leading-relaxed text-muted">
        {isExpanded ? <p>{content}</p> : <p className="line-clamp-2">{content}</p>}
      </div>

      <button
        onClick={handleClick}
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brass hover:text-brass-dark"
      >
        {isExpanded ? '收起' : '展开'}
        <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>
    </article>
  )
}
