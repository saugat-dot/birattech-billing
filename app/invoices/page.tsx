'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, FileText, Eye, Pencil, Trash2, Download } from 'lucide-react'
import Link from 'next/link'
import { Invoice } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Select } from '@/components/ui/Select'
import { formatCurrency, formatDate, isOverdue } from '@/lib/utils'
import { toast } from '@/components/ui/Toaster'

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const r = await fetch('/api/invoices')
    const data = await r.json()
    setInvoices(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtered = invoices.filter(inv => {
    const matchSearch = !search ||
      inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      inv.client.name.toLowerCase().includes(search.toLowerCase()) ||
      inv.client.company?.toLowerCase().includes(search.toLowerCase())
    const overdue = isOverdue(inv.dueDate, inv.status)
    const statusMatch = statusFilter === 'all' ||
      (statusFilter === 'overdue' ? overdue : inv.status === statusFilter)
    return matchSearch && statusMatch
  })

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this invoice?')) return
    await fetch(`/api/invoices/${id}`, { method: 'DELETE' })
    setInvoices(prev => prev.filter(i => i.id !== id))
    toast('Invoice deleted')
  }

  return (
    <div>
      <PageHeader
        title="Invoices"
        subtitle={`${invoices.length} total invoices`}
        actions={
          <Link href="/invoices/new">
            <Button><Plus className="w-4 h-4" /> New Invoice</Button>
          </Link>
        }
      />
      <div className="p-8">
        <Card>
          {/* Filters */}
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input className="pl-9" placeholder="Search by number, client..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-40">
              <option value="all">All Status</option>
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
              <option value="partial">Partial</option>
              <option value="overdue">Overdue</option>
            </Select>
            <span className="text-sm text-slate-400">{filtered.length} results</span>
          </div>

          {loading ? (
            <div className="p-8 space-y-3">
              {[1,2,3,4,5].map(i => <div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <FileText className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400">No invoices found</p>
              <Link href="/invoices/new">
                <Button size="sm" className="mt-4"><Plus className="w-4 h-4" /> Create First Invoice</Button>
              </Link>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-3">Invoice No.</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Client</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Date</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Due Date</th>
                  <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Amount</th>
                  <th className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Status</th>
                  <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv, i) => {
                  const overdue = isOverdue(inv.dueDate, inv.status)
                  return (
                    <motion.tr
                      key={inv.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-slate-50 hover:bg-blue-50/30 transition-colors group"
                    >
                      <td className="px-6 py-3.5">
                        <Link href={`/invoices/${inv.id}`} className="font-mono text-sm text-blue-600 hover:text-blue-800 font-semibold">
                          {inv.invoiceNumber}
                        </Link>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="text-sm font-medium text-slate-800">{inv.client.name}</p>
                        {inv.client.company && <p className="text-xs text-slate-400">{inv.client.company}</p>}
                      </td>
                      <td className="px-3 py-3.5 text-sm text-slate-500">{formatDate(inv.invoiceDate)}</td>
                      <td className="px-3 py-3.5 text-sm text-slate-500">{formatDate(inv.dueDate)}</td>
                      <td className="px-3 py-3.5 text-sm font-semibold text-slate-900 text-right">{formatCurrency(inv.grandTotal)}</td>
                      <td className="px-3 py-3.5 text-center">
                        <Badge variant={overdue ? 'overdue' : inv.status as any}>
                          {overdue ? 'Overdue' : inv.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link href={`/invoices/${inv.id}`}>
                            <Button variant="ghost" size="sm" className="p-1.5"><Eye className="w-3.5 h-3.5" /></Button>
                          </Link>
                          <Link href={`/invoices/${inv.id}/edit`}>
                            <Button variant="ghost" size="sm" className="p-1.5"><Pencil className="w-3.5 h-3.5" /></Button>
                          </Link>
                          <Button variant="ghost" size="sm" className="p-1.5 text-red-400 hover:text-red-600" onClick={() => handleDelete(inv.id)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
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
