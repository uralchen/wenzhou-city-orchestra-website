import { Loader2 } from 'lucide-react'

type LoadingStateProps = {
  label?: string
  variant?: 'inline' | 'block' | 'skeleton' | 'table'
  rows?: number
  className?: string
}

export default function LoadingState({
  label = '加载中...',
  variant = 'block',
  rows = 4,
  className = '',
}: LoadingStateProps) {
  if (variant === 'skeleton') {
    return (
      <div className={`space-y-3 ${className}`} role="status" aria-live="polite" aria-label={label}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    )
  }

  if (variant === 'table') {
    return (
      <div className={`py-10 ${className}`} role="status" aria-live="polite">
        <div className="flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" aria-hidden="true" />
          <p className="text-sm text-slate-500">{label}</p>
        </div>
      </div>
    )
  }

  if (variant === 'inline') {
    return (
      <span className={`inline-flex items-center gap-2 text-sm text-slate-500 ${className}`} role="status">
        <Loader2 className="h-4 w-4 animate-spin text-blue-600" aria-hidden="true" />
        {label}
      </span>
    )
  }

  return (
    <div
      className={`flex flex-col items-center justify-center py-12 ${className}`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="mb-3 h-8 w-8 animate-spin text-blue-600" aria-hidden="true" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  )
}
