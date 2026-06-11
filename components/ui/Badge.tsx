import { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'paid' | 'unpaid' | 'partial' | 'overdue'
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold',
        {
          'bg-slate-100 text-slate-600': variant === 'default',
          'bg-emerald-50 text-emerald-700 border border-emerald-200': variant === 'paid',
          'bg-red-50 text-red-600 border border-red-200': variant === 'unpaid',
          'bg-amber-50 text-amber-700 border border-amber-200': variant === 'partial',
          'bg-orange-50 text-orange-700 border border-orange-200': variant === 'overdue',
        },
        className
      )}
      {...props}
    />
  )
}
