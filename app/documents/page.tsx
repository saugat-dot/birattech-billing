'use client'
import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Invoice, Receipt } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { InvoiceTemplate } from '@/components/pdf/InvoiceTemplate'
import { ReceiptTemplate } from '@/components/pdf/ReceiptTemplate'
import { toast } from '@/components/ui/Toaster'
import { formatCurrency, formatDate, isOverdue } from '@/lib/utils'
import { Search, FileText, Receipt as ReceiptIcon, Download, Eye, Trash2, FolderOpen } from 'lucide-react'

type DocItem = { type: 'invoice'; data: Invoice } | { type: 'receipt'; data: Receipt }

export default function DocumentsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [preview, setPreview] = useState<DocItem | null>(null)
  const printRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    Promise.all([
      fetch('/api/invoices').then(r => r.json()),
      fetch('/api/receipts').then(r => r.json()),
    ]).then(([invs, recs]) => {
      setInvoices(invs); setReceipts(recs); setLoading(false)
    })
  }, [])

  const docs: DocItem[] = [
    ...invoices.map(d => ({ type: 'invoice' as const, data: d })),
    ...receipts.map(d => ({ type: 'receipt' as const, data: d })),
  ].sort((a, b) => {
    const dateA = a.type === 'invoice' ? a.data.invoiceDate : a.data.receiptDate
    const dateB = b.type === 'invoice' ? b.data.invoiceDate : b.data.receiptDate
    return new Date(dateB).getTime() - new Date(dateA).getTime()
  })

  const filtered = docs.filter(doc => {
    const matchType = typeFilter === 'all' || doc.type === typeFilter
    const num = doc.type === 'invoice' ? doc.data.invoiceNumber : doc.data.receiptNumber
    const name = doc.data.client.name
    const matchSearch = !search || num.toLowerCase().includes(search.toLowerCase()) || name.toLowerCase().includes(search.toLowerCase())
    return matchType && matchSearch
  })

  const handleDelete = async (doc: DocItem) => {
    const num = doc.type === 'invoice' ? (doc.data as Invoice).invoiceNumber : (doc.data as Receipt).receiptNumber
    if (!confirm(`Delete ${num}?`)) return
    if (doc.type === 'invoice') {
      await fetch(`/api/invoices/${doc.data.id}`, { method: 'DELETE' })
      setInvoices(prev => prev.filter(i => i.id !== doc.data.id))
    } else {
      await fetch(`/api/receipts/${doc.data.id}`, { method: 'DELETE' })
      setReceipts(prev => prev.filter(r => r.id !== doc.data.id))
    }
    toast('Document deleted')
  }

  const handleExportPDF = async (doc: DocItem) => {
    setPreview(doc)
    setTimeout(async () => {
      try {
        const { default: jsPDF } = await import('jspdf')
        const { default: html2canvas } = await import('html2canvas')
        if (!printRef.current) return
        const canvas = await html2canvas(printRef.current, { scale: 2, useCORS: true })
        const imgData = canvas.toDataURL('image/png')
        const pdf = new jsPDF('p', 'mm', 'a4')
        const w = pdf.internal.pageSize.getWidth()
        const h = (canvas.height * w) / canvas.width
        pdf.addImage(imgData, 'PNG', 0, 0, w, h)
        const num = doc.type === 'invoice' ? (doc.data as Invoice).invoiceNumber : (doc.data as Receipt).receiptNumber
        pdf.save(`${num}.pdf`)
        toast('PDF exported!')
      } catch { toast('Export failed', 'error') }
    }, 400)
  }

  return (
    <div>
      <PageHeader
        title="Document Manager"
        subtitle={`${docs.length} documents — invoices & receipts`}
      />
      <div className="p-8">
        <Card>
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input className="pl-9" placeholder="Search documents..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="w-36">
              <option value="all">All Types</option>
              <option value="invoice">Invoices</option>
              <option value="receipt">Receipts</option>
            </Select>
            <span className="text-sm text-slate-400">{filtered.length} documents</span>
          </div>

          {loading ? (
            <div className="p-8 grid grid-cols-3 gap-4">
              {[1,2,3,4,5,6].map(i => <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <FolderOpen className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400">No documents found</p>
            </div>
          ) : (
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((doc, i) => {
                const isInv = doc.type === 'invoice'
                const inv = isInv ? doc.data as Invoice : null
                const rec = !isInv ? doc.data as Receipt : null
                const num = isInv ? inv!.invoiceNumber : rec!.receiptNumber
                const date = isInv ? inv!.invoiceDate : rec!.receiptDate
                const amount = isInv ? inv!.grandTotal : rec!.amount
                const status = isInv ? inv!.status : 'paid'
                const overdueBool = isInv ? isOverdue(inv!.dueDate, inv!.status) : false

                return (
                  <motion.div
                    key={doc.data.id}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="group bg-white border border-slate-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => setPreview(doc)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${isInv ? 'bg-blue-100' : 'bg-emerald-100'}`}>
                        {isInv
                          ? <FileText className="w-4 h-4 text-blue-600" />
                          : <ReceiptIcon className="w-4 h-4 text-emerald-600" />
                        }
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${isInv ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                        {doc.type}
                      </span>
                    </div>
                    <p className="font-mono text-xs font-bold text-slate-700 mb-1">{num}</p>
                    <p className="text-sm font-semibold text-slate-900 truncate">{doc.data.client.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{formatDate(date)}</p>
                    <p className="text-sm font-bold text-[#0057B8] mt-2">{formatCurrency(amount)}</p>

                    {isInv && (
                      <div className="mt-2">
                        <Badge variant={overdueBool ? 'overdue' : status as any}>
                          {overdueBool ? 'Overdue' : status}
                        </Badge>
                      </div>
                    )}

                    <div className="flex gap-1 mt-3 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                      <Button size="sm" variant="ghost" className="flex-1 py-1 text-xs" onClick={() => setPreview(doc)}>
                        <Eye className="w-3 h-3" /> View
                      </Button>
                      <Button size="sm" variant="ghost" className="flex-1 py-1 text-xs" onClick={() => handleExportPDF(doc)}>
                        <Download className="w-3 h-3" /> PDF
                      </Button>
                      <Button size="sm" variant="ghost" className="py-1 px-2 text-red-400" onClick={() => handleDelete(doc)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Preview Modal */}
      <Modal open={!!preview} onClose={() => setPreview(null)} title="Document Preview" size="2xl">
        {preview && (
          <div className="p-6">
            <div className="mb-4 flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => window.print()}>Print</Button>
              <Button size="sm" onClick={() => handleExportPDF(preview)}>
                <Download className="w-4 h-4" /> Export PDF
              </Button>
            </div>
            <div ref={printRef}>
              {preview.type === 'invoice'
                ? <InvoiceTemplate invoice={preview.data as Invoice} />
                : <ReceiptTemplate receipt={preview.data as Receipt} />
              }
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
