'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, FileText, Receipt, Users, CreditCard,
  BarChart3, FolderOpen, ChevronRight, Settings, LogOut, Zap
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/invoices', icon: FileText, label: 'Invoices' },
  { href: '/receipts', icon: Receipt, label: 'Receipts' },
  { href: '/clients', icon: Users, label: 'Clients' },
  { href: '/payments', icon: CreditCard, label: 'Payments' },
  { href: '/reports', icon: BarChart3, label: 'Reports' },
  { href: '/documents', icon: FolderOpen, label: 'Documents' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-[#001E4E] flex flex-col h-full relative overflow-hidden shrink-0">
      {/* Ambient glow */}
      <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-blue-600/20 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Logo */}
      <div className="px-5 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="font-display font-bold text-white text-[15px] leading-tight tracking-tight">BiratTech</h1>
            <p className="text-blue-300/70 text-[10px] font-medium tracking-widest uppercase leading-none mt-0.5">Billing System</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all relative group',
                  active
                    ? 'bg-white/10 text-white'
                    : 'text-blue-200/60 hover:text-blue-100 hover:bg-white/5'
                )}
              >
                {active && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-600/30 to-blue-500/10 border border-blue-400/20"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <item.icon className={cn('w-4 h-4 relative z-10', active ? 'text-blue-300' : '')} />
                <span className="relative z-10">{item.label}</span>
                {active && <ChevronRight className="w-3 h-3 ml-auto relative z-10 text-blue-400" />}
              </motion.div>
            </Link>
          )
        })}
      </nav>

      {/* Bottom info */}
      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">BT</div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-semibold truncate">BiratTech Admin</p>
            <p className="text-blue-400/60 text-[10px] truncate">birattech.team@gmail.com</p>
          </div>
          <Settings className="w-3.5 h-3.5 text-blue-400/50" />
        </div>
      </div>
    </aside>
  )
}
