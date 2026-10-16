'use client'

import * as React from 'react'

export function Dialog({ open, onOpenChange, children }: { open: boolean; onOpenChange: (v: boolean) => void; children: React.ReactNode }) {
  if (!open) return null as any
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-ink/40" onClick={() => onOpenChange(false)} />
      <div className="relative z-10 w-full max-w-lg mx-4">{children}</div>
    </div>
  )
}

export function DialogContent({ className = '', children }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`bg-surface border border-border rounded-md shadow-panel p-6 ${className}`}>{children}</div>
}

export function DialogHeader({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`mb-4 ${className}`} {...props} />
}

export function DialogTitle({ className = '', ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={`text-lg font-semibold text-ink ${className}`} {...props} />
}

export function DialogDescription({ className = '', ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={`text-sm text-muted ${className}`} {...props} />
}

export function DialogFooter({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`mt-6 flex justify-end gap-2 ${className}`} {...props} />
}

export function DialogTrigger({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

export default Dialog
