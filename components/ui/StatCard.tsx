'use client'
import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string
  subtitle?: string
  icon: ReactNode
  color: 'blue' | 'green' | 'red' | 'orange' | 'purple'
  trend?: { value: number; label: string }
  index?: number
}

const colors = {
  blue: { bg: 'bg-blue-50', icon: 'bg-blue-600', text: 'text-blue-600', border: 'border-blue-100' },
  green: { bg: 'bg-emerald-50', icon: 'bg-emerald-600', text: 'text-emerald-600', border: 'border-emerald-100' },
  red: { bg: 'bg-red-50', icon: 'bg-red-600', text: 'text-red-600', border: 'border-red-100' },
  orange: { bg: 'bg-orange-50', icon: 'bg-orange-500', text: 'text-orange-600', border: 'border-orange-100' },
  purple: { bg: 'bg-purple-50', icon: 'bg-purple-600', text: 'text-purple-600', border: 'border-purple-100' },
}

export function StatCard({ title, value, subtitle, icon, color, trend, index = 0 }: StatCardProps) {
  const c = colors[color]
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className={`bg-white rounded-xl border ${c.border} shadow-sm p-5 relative overflow-hidden`}
    >
      <div className={`absolute top-0 right-0 w-24 h-24 ${c.bg} rounded-bl-[100px] opacity-40`} />
      <div className="flex items-start justify-between relative">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-display font-bold text-slate-900 mt-1 tracking-tight">{value}</p>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend.value >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {trend.value >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(trend.value)}% {trend.label}
            </div>
          )}
        </div>
        <div className={`w-10 h-10 ${c.icon} rounded-xl flex items-center justify-center text-white shadow-sm`}>
          {icon}
        </div>
      </div>
    </motion.div>
  )
}
