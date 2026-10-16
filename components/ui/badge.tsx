'use client'

import * as React from 'react'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'outline'
}

export function Badge({ className = '', variant = 'default', ...props }: BadgeProps) {
  const variants: Record<string, string> = {
    default: 'bg-ink text-white',
    secondary: 'bg-paper text-muted border border-border',
    outline: 'border border-border text-ink bg-surface',
  }
  return (
    <span
      className={`inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium ${variants[variant]} ${className}`}
      {...props}
    />
  )
}

export default Badge
