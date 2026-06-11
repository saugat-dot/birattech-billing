import { InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900',
        'focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500',
        'disabled:bg-slate-50 disabled:text-slate-400',
        'transition-colors',
        className
      )}
      {...props}
    />
  )
)
Input.displayName = 'Input'
