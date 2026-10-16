'use client'

import * as React from 'react'

const TabsContext = React.createContext<{
  value: string
  onValueChange: (value: string) => void
} | null>(null)

export function Tabs({
  className = '',
  defaultValue,
  value: controlledValue,
  onValueChange,
  children,
}: {
  className?: string
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
  children: React.ReactNode
}) {
  const [internalValue, setInternalValue] = React.useState(defaultValue || '')
  const value = controlledValue ?? internalValue

  const handleChange = (next: string) => {
    if (controlledValue === undefined) {
      setInternalValue(next)
    }
    onValueChange?.(next)
  }

  return (
    <TabsContext.Provider value={{ value, onValueChange: handleChange }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

export function TabsList({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={`inline-flex gap-1 rounded-sm border border-border bg-paper p-1 ${className}`}>
      {children}
    </div>
  )
}

export function TabsTrigger({ className = '', value, children }: { className?: string; value: string; children: React.ReactNode }) {
  const ctx = React.useContext(TabsContext)
  const isActive = ctx?.value === value

  return (
    <button
      type="button"
      onClick={() => ctx?.onValueChange(value)}
      className={`px-4 py-2 text-sm rounded-sm transition-colors ${
        isActive ? 'bg-surface text-ink font-medium shadow-soft' : 'text-muted hover:text-ink hover:bg-surface/70'
      } ${className}`}
    >
      {children}
    </button>
  )
}

export function TabsContent({ className = '', value, children }: { className?: string; value: string; children: React.ReactNode }) {
  const ctx = React.useContext(TabsContext)
  if (ctx?.value !== value) return null
  return <div className={className}>{children}</div>
}

export default Tabs
