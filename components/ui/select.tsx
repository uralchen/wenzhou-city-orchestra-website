"use client"

import * as React from 'react'

type SelectContextType = {
  value: string | undefined
  onChange: (v: string) => void
}

const SelectContext = React.createContext<SelectContextType | null>(null)

export function Select({ value, onValueChange, children, className = '' }: { value?: string; onValueChange?: (v: string) => void; children: React.ReactNode; className?: string }) {
  const [internal, setInternal] = React.useState<string | undefined>(value)
  React.useEffect(() => setInternal(value), [value])
  const ctx = React.useMemo<SelectContextType>(() => ({
    value: internal,
    onChange: (v: string) => {
      setInternal(v)
      onValueChange?.(v)
    }
  }), [internal, onValueChange])
  return <SelectContext.Provider value={ctx}><div className={className}>{children}</div></SelectContext.Provider>
}

export function SelectTrigger({ className = '', children, ...props }: React.HTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`w-full h-10 rounded-md border border-gray-300 bg-white px-3 text-left text-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-amber-500 ${className}`} {...props}>
      {children}
    </button>
  )
}

export function SelectValue({ placeholder }: { placeholder?: string }) {
  const ctx = React.useContext<SelectContextType | null>(SelectContext)
  return <span className="text-gray-700">{ctx?.value || placeholder}</span>
}

export function SelectContent({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={`mt-2 w-full rounded-md border bg-white shadow ${className}`}>
      {children}
    </div>
  )
}

export function SelectItem({ value, children, className = '' }: { value: string; children: React.ReactNode; className?: string }) {
  const ctx = React.useContext<SelectContextType | null>(SelectContext)
  const selected = ctx?.value === value
  return (
    <button
      type="button"
      onClick={() => ctx?.onChange(value)}
      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 ${selected ? 'bg-amber-50 text-amber-700' : 'text-gray-800'} ${className}`}
    >
      {children}
    </button>
  )
}

export default Select




