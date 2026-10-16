'use client'

import type { ReactNode } from 'react'
import { AlertCircle, ShieldX, WifiOff, FileQuestion } from 'lucide-react'
import { Button } from '@/components/ui/button'

type ErrorVariant = 'network' | 'permission' | 'notFound' | 'generic'

type ErrorStateProps = {
  title?: string
  message?: string
  variant?: ErrorVariant
  onRetry?: () => void
  action?: ReactNode
  compact?: boolean
  className?: string
}

const PRESETS: Record<
  ErrorVariant,
  { title: string; message: string; icon: typeof AlertCircle }
> = {
  network: {
    title: '网络异常',
    message: '无法加载数据，请检查网络连接后重试。若持续失败，请联系教务。',
    icon: WifiOff,
  },
  permission: {
    title: '权限不足',
    message: '您没有访问此内容的权限。可返回上一页，或联系教务开通相应角色。',
    icon: ShieldX,
  },
  notFound: {
    title: '未找到内容',
    message: '请求的资源不存在或已被移除。请返回列表重试，或联系教务确认。',
    icon: FileQuestion,
  },
  generic: {
    title: '加载失败',
    message: '数据加载出现问题。请点击重试；若仍失败，请联系教务并说明当前页面。',
    icon: AlertCircle,
  },
}

export default function ErrorState({
  title,
  message,
  variant = 'generic',
  onRetry,
  action,
  compact = false,
  className = '',
}: ErrorStateProps) {
  const preset = PRESETS[variant]
  const Icon = preset.icon

  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        compact ? 'py-8 px-4' : 'py-14 px-6'
      } ${className}`}
      role="alert"
    >
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-sm border border-red-200 bg-red-50 text-red-700">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-ink">{title ?? preset.title}</h3>
      <p className="mt-2 max-w-md text-sm text-muted leading-relaxed">{message ?? preset.message}</p>
      {(onRetry || action) && (
        <div className="mt-5 flex items-center gap-3">
          {onRetry && (
            <Button type="button" variant="outline" onClick={onRetry}>
              重试
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  )
}
