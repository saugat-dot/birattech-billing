'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, CheckCircle, Clock, AlertTriangle, TrendingUp, Plus, Receipt } from 'lucide-react'
import Link from 'next/link'
import { Invoice } from '@/types'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/layout/PageHeader'
import { formatCurrency, formatDate, isOverdue } from '@/lib/utils'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts'

export default function DashboardPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/invoices')
      .then(r => r.json())
      .then(data => { setInvoices(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const stats = {
    total: invoices.length,
    paid: invoices.filter(i => i.status === 'paid').length,
    unpaid: invoices.filter(i => i.status === 'unpaid').length,
    overdue: invoices.filter(i => isOverdue(i.dueDate, i.status)).length,
    totalRevenue: invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.grandTotal, 0),
    pendingRevenue: invoices.filter(i => i.status !== 'paid').reduce((s, i) => s + (i.grandTotal - i.paidAmount), 0),
  }

  // Monthly data
  const monthlyMap: Record<string, { revenue: number; pending: number; invoices: number }> = {}
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  invoices.forEach(inv => {
    const d = new Date(inv.invoiceDate)
    const key = months[d.getMonth()] + ' ' + d.getFullYear()
    if (!monthlyMap[key]) monthlyMap[key] = { revenue: 0, pending: 0, invoices: 0 }
    if (inv.status === 'paid') monthlyMap[key].revenue += inv.grandTotal
    else monthlyMap[key].pending += inv.grandTotal - inv.paidAmount
    monthlyMap[key].invoices++
  })
  const monthlyData = Object.entries(monthlyMap)
    .slice(-6)
    .map(([month, d]) => ({ month, ...d }))

  const recentInvoices = invoices.slice(0, 6)

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="BiratTech Billing Overview"
        actions={
          <div className="flex gap-2">
            <Link href="/receipts/new">
              <Button variant="outline" size="sm">
                <Receipt className="w-4 h-4" /> New Receipt
              </Button>
            </Link>
            <Link href="/invoices/new">
              <Button size="sm">
                <Plus className="w-4 h-4" /> New Invoice
              </Button>
            </Link>
          </div>
        }
      />

      <div className="p-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard title="Total Invoices" value={String(stats.total)} icon={<FileText className="w-5 h-5" />} color="blue" index={0} />
          <StatCard title="Paid" value={String(stats.paid)} icon={<CheckCircle className="w-5 h-5" />} color="green" index={1} />
          <StatCard title="Unpaid" value={String(stats.unpaid)} icon={<Clock className="w-5 h-5" />} color="red" index={2} />
          <StatCard title="Overdue" value={String(stats.overdue)} icon={<AlertTriangle className="w-5 h-5" />} color="orange" index={3} />
          <StatCard title="Total Revenue" value={formatCurrency(stats.totalRevenue)} subtitle="Collected" icon={<TrendingUp className="w-5 h-5" />} color="purple" index={4} />
          <StatCard title="Pending" value={formatCurrency(stats.pendingRevenue)} subtitle="Outstanding" icon={<Clock className="w-5 h-5" />} color="orange" index={5} />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0057B8" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#0057B8" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={v => 'Rs.' + (v/1000) + 'k'} />
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                    <Area type="monotone" dataKey="revenue" stroke="#0057B8" fill="url(#revGrad)" strokeWidth={2} name="Revenue" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card>
              <CardHeader>
                <CardTitle>Revenue vs Pending</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={monthlyData} barSize={14}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={v => 'Rs.' + (v/1000) + 'k'} />
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                    <Legend />
                    <Bar dataKey="revenue" name="Revenue" fill="#0057B8" radius={[3,3,0,0]} />
                    <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[3,3,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Invoices */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Invoices</CardTitle>
              <Link href="/invoices">
                <Button variant="ghost" size="sm">View All →</Button>
              </Link>
            </CardHeader>
            {loading ? (
              <CardContent>
                <div className="space-y-3">
                  {[1,2,3].map(i => (
                    <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
                  ))}
                </div>
              </CardContent>
            ) : recentInvoices.length === 0 ? (
              <CardContent>
                <div className="text-center py-12">
                  <FileText className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                  <p className="text-slate-400 text-sm">No invoices yet. Create your first invoice.</p>
                  <Link href="/invoices/new">
                    <Button size="sm" className="mt-4"><Plus className="w-4 h-4" /> Create Invoice</Button>
                  </Link>
                </div>
              </CardContent>
            ) : (
              <div>
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-3">Invoice</th>
                      <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Client</th>
                      <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Date</th>
                      <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Amount</th>
                      <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentInvoices.map((inv, i) => (
                      <motion.tr
                        key={inv.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-6 py-3">
                          <Link href={`/invoices/${inv.id}`} className="font-mono text-sm text-blue-600 hover:text-blue-800 font-medium">
                            {inv.invoiceNumber}
                          </Link>
                        </td>
                        <td className="px-3 py-3 text-sm text-slate-700">{inv.client.name}</td>
                        <td className="px-3 py-3 text-sm text-slate-500">{formatDate(inv.invoiceDate)}</td>
                        <td className="px-3 py-3 text-sm font-semibold text-slate-900 text-right">{formatCurrency(inv.grandTotal)}</td>
                        <td className="px-6 py-3 text-right">
                          <Badge variant={isOverdue(inv.dueDate, inv.status) ? 'overdue' : inv.status as any}>
                            {isOverdue(inv.dueDate, inv.status) ? 'Overdue' : inv.status}
                          </Badge>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
