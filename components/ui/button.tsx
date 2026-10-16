'use client'

import * as React from 'react'

export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  asChild?: boolean
  variant?: 'default' | 'primary' | 'outline' | 'ghost' | 'destructive' | 'danger' | 'secondary'
  size?: 'sm' | 'md' | 'lg'
  children?: React.ReactNode
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className = '', variant = 'default', size = 'md', asChild, children, ...rest },
  ref
) {
  const resolvedVariant = variant === 'primary' ? 'default' : variant === 'danger' ? 'destructive' : variant
  const base =
    'inline-flex items-center justify-center rounded-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brass/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-50 disabled:pointer-events-none'
  const variants: Record<string, string> = {
    default: 'bg-ink text-white hover:bg-ink/90',
    outline: 'border border-border text-ink bg-surface hover:bg-paper',
    ghost: 'text-ink hover:bg-paper',
    destructive: 'bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-400/40',
    secondary: 'bg-navy text-white hover:bg-navy-soft',
  }
  const sizes: Record<string, string> = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-sm',
    lg: 'h-11 px-6 text-base',
  }
  return (
    <button ref={ref} className={`${base} ${variants[resolvedVariant]} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </button>
  )
})

export default Button
