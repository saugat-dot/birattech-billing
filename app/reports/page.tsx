'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Invoice } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { formatCurrency, formatDate, isOverdue } from '@/lib/utils'
import { Download, TrendingUp, BarChart3, FileText, Calendar } from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart, Pie, Cell, LineChart, Line
} from 'recharts'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const COLORS = ['#0057B8','#10b981','#f59e0b','#ef4444','#8b5cf6']

export default function ReportsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [year, setYear] = useState(new Date().getFullYear())

  useEffect(() => {
    fetch('/api/invoices').then(r => r.json()).then(d => { setInvoices(d); setLoading(false) })
  }, [])

  const filtered = invoices.filter(i => new Date(i.invoiceDate).getFullYear() === year)

  // Monthly breakdown
  const monthlyData = MONTHS.map((month, idx) => {
    const monthInvoices = filtered.filter(i => new Date(i.invoiceDate).getMonth() === idx)
    return {
      month,
      revenue: monthInvoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.grandTotal, 0),
      pending: monthInvoices.filter(i => i.status !== 'paid').reduce((s, i) => s + (i.grandTotal - i.paidAmount), 0),
      invoices: monthInvoices.length,
    }
  })

  // Status distribution
  const statusData = [
    { name: 'Paid', value: filtered.filter(i => i.status === 'paid').length },
    { name: 'Unpaid', value: filtered.filter(i => i.status === 'unpaid').length },
    { name: 'Partial', value: filtered.filter(i => i.status === 'partial').length },
    { name: 'Overdue', value: filtered.filter(i => isOverdue(i.dueDate, i.status)).length },
  ].filter(d => d.value > 0)

  // Top clients
  const clientRevMap: Record<string, { name: string; revenue: number; count: number }> = {}
  filtered.forEach(inv => {
    if (!clientRevMap[inv.clientId]) clientRevMap[inv.clientId] = { name: inv.client.name, revenue: 0, count: 0 }
    if (inv.status === 'paid') clientRevMap[inv.clientId].revenue += inv.grandTotal
    clientRevMap[inv.clientId].count++
  })
  const topClients = Object.values(clientRevMap).sort((a, b) => b.revenue - a.revenue).slice(0, 5)

  const totalRevenue = filtered.filter(i => i.status === 'paid').reduce((s, i) => s + i.grandTotal, 0)
  const totalPending = filtered.filter(i => i.status !== 'paid').reduce((s, i) => s + (i.grandTotal - i.paidAmount), 0)
  const avgInvoice = filtered.length > 0 ? filtered.reduce((s, i) => s + i.grandTotal, 0) / filtered.length : 0

  const exportCSV = () => {
    const rows = [
      ['Invoice No', 'Client', 'Date', 'Due Date', 'Amount', 'Paid', 'Status'],
      ...filtered.map(i => [
        i.invoiceNumber, i.client.name, formatDate(i.invoiceDate), formatDate(i.dueDate),
        i.grandTotal, i.paidAmount, isOverdue(i.dueDate, i.status) ? 'Overdue' : i.status
      ])
    ]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `birattech-report-${year}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  const years = Array.from(new Set(invoices.map(i => new Date(i.invoiceDate).getFullYear()))).sort((a, b) => b - a)
  if (!years.includes(year)) years.unshift(year)

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Financial overview and business insights"
        actions={
          <div className="flex gap-3">
            <Select value={String(year)} onChange={e => setYear(Number(e.target.value))} className="w-28">
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </Select>
            <Button variant="outline" onClick={exportCSV}><Download className="w-4 h-4" /> Export CSV</Button>
          </div>
        }
      />
      <div className="p-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Annual Revenue" value={formatCurrency(totalRevenue)} subtitle={`${year}`} icon={<TrendingUp className="w-5 h-5" />} color="green" index={0} />
          <StatCard title="Pending Revenue" value={formatCurrency(totalPending)} icon={<BarChart3 className="w-5 h-5" />} color="orange" index={1} />
          <StatCard title="Total Invoices" value={String(filtered.length)} subtitle={`in ${year}`} icon={<FileText className="w-5 h-5" />} color="blue" index={2} />
          <StatCard title="Avg Invoice Value" value={formatCurrency(avgInvoice)} icon={<Calendar className="w-5 h-5" />} color="purple" index={3} />
        </div>

        {/* Monthly Revenue Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader><CardTitle>Monthly Revenue — {year}</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="revG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0057B8" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#0057B8" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="pendG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => 'Rs.' + (v/1000).toFixed(0) + 'k'} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Legend />
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0057B8" fill="url(#revG)" strokeWidth={2} />
                  <Area type="monotone" dataKey="pending" name="Pending" stroke="#f59e0b" fill="url(#pendG)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Invoice count per month */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card>
              <CardHeader><CardTitle>Invoices Per Month</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={monthlyData} barSize={18}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="invoices" name="Invoices" fill="#0057B8" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Status pie */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <Card>
              <CardHeader><CardTitle>Invoice Status Distribution</CardTitle></CardHeader>
              <CardContent>
                {statusData.length === 0 ? (
                  <div className="flex items-center justify-center h-48 text-slate-400 text-sm">No data for {year}</div>
                ) : (
                  <div className="flex items-center gap-4">
                    <ResponsiveContainer width="60%" height={200}>
                      <PieChart>
                        <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                          {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2">
                      {statusData.map((item, i) => (
                        <div key={item.name} className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                          <span className="text-sm text-slate-600">{item.name}</span>
                          <span className="text-sm font-bold text-slate-800 ml-auto">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Top Clients */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card>
            <CardHeader><CardTitle>Top Clients by Revenue — {year}</CardTitle></CardHeader>
            <CardContent>
              {topClients.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-8">No data for {year}</p>
              ) : (
                <div className="space-y-3">
                  {topClients.map((client, i) => {
                    const pct = totalRevenue > 0 ? (client.revenue / totalRevenue) * 100 : 0
                    return (
                      <div key={client.name} className="flex items-center gap-4">
                        <span className="text-xs font-bold text-slate-400 w-5">{i + 1}</span>
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-slate-800">{client.name}</span>
                            <span className="text-sm font-bold text-slate-700">{formatCurrency(client.revenue)}</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ delay: 0.5 + i * 0.1, duration: 0.6 }}
                              className="h-full bg-[#0057B8] rounded-full"
                            />
                          </div>
                        </div>
                        <span className="text-xs text-slate-400 w-12 text-right">{pct.toFixed(1)}%</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Invoice History Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Invoice History — {year}</CardTitle>
              <span className="text-xs text-slate-400">{filtered.length} invoices</span>
            </CardHeader>
            {filtered.length === 0 ? (
              <CardContent><p className="text-center text-slate-400 py-6">No invoices in {year}</p></CardContent>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/50">
                      {['Invoice No.','Client','Date','Due Date','Amount','Paid','Balance','Status'].map(h => (
                        <th key={h} className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((inv, i) => {
                      const overdueBool = isOverdue(inv.dueDate, inv.status)
                      return (
                        <tr key={inv.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-3 font-mono text-xs text-blue-600 font-semibold">{inv.invoiceNumber}</td>
                          <td className="px-4 py-3 text-sm text-slate-700">{inv.client.name}</td>
                          <td className="px-4 py-3 text-sm text-slate-500">{formatDate(inv.invoiceDate)}</td>
                          <td className={`px-4 py-3 text-sm ${overdueBool ? 'text-red-500' : 'text-slate-500'}`}>{formatDate(inv.dueDate)}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-slate-800">{formatCurrency(inv.grandTotal)}</td>
                          <td className="px-4 py-3 text-sm text-emerald-600">{formatCurrency(inv.paidAmount)}</td>
                          <td className="px-4 py-3 text-sm text-red-500">{formatCurrency(inv.grandTotal - inv.paidAmount)}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                              overdueBool ? 'bg-orange-50 text-orange-700' :
                              inv.status === 'paid' ? 'bg-emerald-50 text-emerald-700' :
                              inv.status === 'partial' ? 'bg-amber-50 text-amber-700' :
                              'bg-red-50 text-red-700'
                            }`}>
                              {overdueBool ? 'Overdue' : inv.status}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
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
