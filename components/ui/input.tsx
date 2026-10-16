'use client'

import * as React from 'react'

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className = '', ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={`w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink shadow-soft placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brass/30 focus:border-brass ${className}`}
        {...props}
      />
    )
  }
)

Input.displayName = 'Input'

export default Input
