'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Invoice } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { formatCurrency, formatDate, isOverdue } from '@/lib/utils'
import { CreditCard, CheckCircle, Clock, AlertTriangle, TrendingUp } from 'lucide-react'
import { toast } from '@/components/ui/Toaster'
import Link from 'next/link'

export default function PaymentsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const load = async () => {
    const r = await fetch('/api/invoices')
    setInvoices(await r.json())
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const markPaid = async (invoice: Invoice) => {
    const updated = { ...invoice, status: 'paid' as const, paidAmount: invoice.grandTotal, paymentDate: new Date().toISOString() }
    await fetch(`/api/invoices/${invoice.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updated) })
    setInvoices(prev => prev.map(i => i.id === invoice.id ? updated : i))
    toast('Payment recorded!')
  }

  const overdue = invoices.filter(i => isOverdue(i.dueDate, i.status))
  const paid = invoices.filter(i => i.status === 'paid')
  const pending = invoices.filter(i => i.status === 'unpaid' || i.status === 'partial')

  const filtered = invoices.filter(i => {
    if (filter === 'paid') return i.status === 'paid'
    if (filter === 'unpaid') return i.status === 'unpaid'
    if (filter === 'partial') return i.status === 'partial'
    if (filter === 'overdue') return isOverdue(i.dueDate, i.status)
    return true
  })

  const totalCollected = paid.reduce((s, i) => s + i.grandTotal, 0)
  const totalPending = pending.reduce((s, i) => s + (i.grandTotal - i.paidAmount), 0)
  const totalOverdue = overdue.reduce((s, i) => s + (i.grandTotal - i.paidAmount), 0)

  return (
    <div>
      <PageHeader title="Payment Tracking" subtitle="Monitor all payments and outstanding balances" />
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Collected" value={formatCurrency(totalCollected)} icon={<TrendingUp className="w-5 h-5" />} color="green" index={0} />
          <StatCard title="Pending" value={formatCurrency(totalPending)} subtitle={`${pending.length} invoices`} icon={<Clock className="w-5 h-5" />} color="blue" index={1} />
          <StatCard title="Overdue" value={formatCurrency(totalOverdue)} subtitle={`${overdue.length} invoices`} icon={<AlertTriangle className="w-5 h-5" />} color="orange" index={2} />
          <StatCard title="Paid Invoices" value={String(paid.length)} subtitle={`of ${invoices.length} total`} icon={<CheckCircle className="w-5 h-5" />} color="purple" index={3} />
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Payment Ledger</CardTitle>
            <Select value={filter} onChange={e => setFilter(e.target.value)} className="w-36">
              <option value="all">All</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="partial">Partial</option>
              <option value="overdue">Overdue</option>
            </Select>
          </CardHeader>

          {loading ? (
            <CardContent>
              {[1,2,3,4].map(i => <div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse mb-3" />)}
            </CardContent>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-3">Invoice</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Client</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Invoice Date</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Due Date</th>
                  <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Total</th>
                  <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Paid</th>
                  <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Balance</th>
                  <th className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Status</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv, i) => {
                  const overdueBool = isOverdue(inv.dueDate, inv.status)
                  const balance = inv.grandTotal - inv.paidAmount
                  return (
                    <motion.tr key={inv.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                      className="border-b border-slate-50 hover:bg-blue-50/20 transition-colors">
                      <td className="px-6 py-3.5">
                        <Link href={`/invoices/${inv.id}`} className="font-mono text-sm text-blue-600 font-semibold hover:underline">{inv.invoiceNumber}</Link>
                      </td>
                      <td className="px-3 py-3.5 text-sm text-slate-700">{inv.client.name}</td>
                      <td className="px-3 py-3.5 text-sm text-slate-500">{formatDate(inv.invoiceDate)}</td>
                      <td className={`px-3 py-3.5 text-sm ${overdueBool ? 'text-red-500 font-medium' : 'text-slate-500'}`}>{formatDate(inv.dueDate)}</td>
                      <td className="px-3 py-3.5 text-sm font-semibold text-slate-800 text-right">{formatCurrency(inv.grandTotal)}</td>
                      <td className="px-3 py-3.5 text-sm text-emerald-600 font-medium text-right">{formatCurrency(inv.paidAmount)}</td>
                      <td className={`px-3 py-3.5 text-sm font-semibold text-right ${balance > 0 ? 'text-red-500' : 'text-slate-400'}`}>{formatCurrency(balance)}</td>
                      <td className="px-3 py-3.5 text-center">
                        <Badge variant={overdueBool ? 'overdue' : inv.status as any}>
                          {overdueBool ? 'Overdue' : inv.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5">
                        {inv.status !== 'paid' && (
                          <Button size="sm" variant="outline" onClick={() => markPaid(inv)} className="text-emerald-600 border-emerald-300 hover:bg-emerald-50 text-xs py-1">
                            <CheckCircle className="w-3 h-3" /> Mark Paid
                          </Button>
                        )}
                      </td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </div>
  )
}
