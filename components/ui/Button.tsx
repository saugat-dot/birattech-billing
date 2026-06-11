import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-medium rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed gap-2',
          {
            'bg-[#0057B8] hover:bg-[#004A9E] text-white focus:ring-blue-500 shadow-sm shadow-blue-500/20': variant === 'primary',
            'bg-slate-100 hover:bg-slate-200 text-slate-700 focus:ring-slate-400': variant === 'secondary',
            'border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 focus:ring-slate-400': variant === 'outline',
            'hover:bg-slate-100 text-slate-600 focus:ring-slate-400': variant === 'ghost',
            'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500': variant === 'danger',
          },
          {
            'text-xs px-3 py-1.5': size === 'sm',
            'text-sm px-4 py-2': size === 'md',
            'text-sm px-5 py-2.5': size === 'lg',
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'
