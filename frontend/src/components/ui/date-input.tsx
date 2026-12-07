import { Calendar, X } from 'lucide-react'
import { useRef } from 'react'

import { cn } from '@/lib/utils'

interface DateInputProps {
  id?: string
  value: string
  onChange: (value: string) => void
  className?: string
  disabled?: boolean
}

export function DateInput({ id, value, onChange, className, disabled }: DateInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const openPicker = () => {
    const el = inputRef.current
    if (!el || disabled) return
    el.focus()
    if (typeof el.showPicker === 'function') {
      try {
        el.showPicker()
      } catch {
        // Fallback if browser restricts programmatic showPicker
      }
    }
  }

  return (
    <div className={cn('relative flex items-center', className)}>
      <input
        ref={inputRef}
        id={id}
        type="date"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'block h-9 w-full rounded-lg border border-slate-200 bg-white pl-3 py-1.5 text-sm text-slate-900 shadow-2xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600/30 focus-visible:border-sky-600 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60',
          value ? 'pr-14' : 'pr-9',
          '[&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:pointer-events-none [&::-webkit-calendar-picker-indicator]:w-0',
        )}
      />

      {value && !disabled ? (
        <button
          type="button"
          onClick={() => onChange('')}
          title="Clear date"
          aria-label="Clear date"
          className="absolute right-8 flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}

      <button
        type="button"
        onClick={openPicker}
        disabled={disabled}
        title="Choose date"
        aria-label="Choose date"
        className="absolute right-1.5 flex h-6 w-6 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50 cursor-pointer"
      >
        <Calendar className="h-4 w-4" />
      </button>
    </div>
  )
}
