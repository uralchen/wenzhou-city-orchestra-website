"use client"

import * as React from 'react'

export function Progress({ value = 0, className = '' }: { value?: number; className?: string }) {
  return (
    <div className={`w-full h-2 bg-gray-200 rounded ${className}`}>
      <div className="h-2 bg-amber-600 rounded" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export default Progress




