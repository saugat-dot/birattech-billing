'use client'
import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Receipt as ReceiptIcon, Download, Printer, Trash2 } from 'lucide-react'
import { Client, Receipt } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Card } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { ReceiptTemplate } from '@/components/pdf/ReceiptTemplate'
import { toast } from '@/components/ui/Toaster'
import { formatCurrency, formatDate, getPaymentMethodLabel } from '@/lib/utils'
import { useForm } from 'react-hook-form'
import { v4 as uuidv4 } from 'uuid'

function ReceiptForm({ clients, onSave, onClose }: { clients: Client[], onSave: (r: Receipt) => void, onClose: () => void }) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      receiptDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'cash',
    }
  })

  const onSubmit = async (data: any) => {
    const client = clients.find(c => c.id === data.clientId)
    if (!client) { toast('Select a client', 'error'); return }
    const nextR = await fetch('/api/next-number?type=receipt').then(r => r.json())
    const receipt: Receipt = {
      id: uuidv4(),
      receiptNumber: nextR.number,
      client,
      clientId: data.clientId,
      receiptDate: data.receiptDate,
      amount: Number(data.amount),
      paymentMethod: data.paymentMethod,
      description: data.description,
      notes: data.notes,
      createdAt: new Date().toISOString(),
    }
    onSave(receipt)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Client *</label>
          <Select {...register('clientId', { required: true })}>
            <option value="">-- Select Client --</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ''}</option>)}
          </Select>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Receipt Date *</label>
          <Input type="date" {...register('receiptDate', { required: true })} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Amount (Rs.) *</label>
          <Input type="number" min="0" step="0.01" {...register('amount', { required: true, min: 1 })} placeholder="0.00" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Payment Method *</label>
          <Select {...register('paymentMethod', { required: true })}>
            <option value="cash">Cash</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="esewa">eSewa</option>
            <option value="khalti">Khalti</option>
            <option value="cheque">Cheque</option>
          </Select>
        </div>
        <div className="col-span-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Description *</label>
          <Input {...register('description', { required: true })} placeholder="Payment description..." />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Notes</label>
          <textarea
            {...register('notes')}
            rows={2}
            className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            placeholder="Optional notes..."
          />
        </div>
      </div>
      <div className="flex gap-3">
        <Button type="submit">Create Receipt</Button>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  )
}

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [previewReceipt, setPreviewReceipt] = useState<Receipt | null>(null)
  const printRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    Promise.all([
      fetch('/api/receipts').then(r => r.json()),
      fetch('/api/clients').then(r => r.json())
    ]).then(([recs, cls]) => {
      setReceipts(recs)
      setClients(cls)
      setLoading(false)
    })
  }, [])

  const filtered = receipts.filter(r =>
    !search ||
    r.receiptNumber.toLowerCase().includes(search.toLowerCase()) ||
    r.client.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleSave = async (receipt: Receipt) => {
    const r = await fetch('/api/receipts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(receipt) })
    const saved = await r.json()
    setReceipts(prev => [saved, ...prev])
    setFormOpen(false)
    toast('Receipt created!')
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this receipt?')) return
    await fetch(`/api/receipts/${id}`, { method: 'DELETE' })
    setReceipts(prev => prev.filter(r => r.id !== id))
    toast('Receipt deleted')
  }

  const handleExportPDF = async (receipt: Receipt) => {
    setPreviewReceipt(receipt)
    setTimeout(async () => {
      try {
        const { default: jsPDF } = await import('jspdf')
        const { default: html2canvas } = await import('html2canvas')
        if (!printRef.current) return
        const canvas = await html2canvas(printRef.current, { scale: 2 })
        const imgData = canvas.toDataURL('image/png')
        const pdf = new jsPDF('p', 'mm', 'a4')
        const w = pdf.internal.pageSize.getWidth()
        const h = (canvas.height * w) / canvas.width
        pdf.addImage(imgData, 'PNG', 0, 0, w, h)
        pdf.save(`${receipt.receiptNumber}.pdf`)
        toast('PDF exported!')
      } catch { toast('Export failed', 'error') }
    }, 300)
  }

  return (
    <div>
      <PageHeader
        title="Receipts"
        subtitle={`${receipts.length} receipts generated`}
        actions={<Button onClick={() => setFormOpen(true)}><Plus className="w-4 h-4" /> New Receipt</Button>}
      />
      <div className="p-8">
        <Card>
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input className="pl-9" placeholder="Search receipts..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>

          {loading ? (
            <div className="p-8 space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <ReceiptIcon className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400">No receipts yet</p>
              <Button size="sm" className="mt-4" onClick={() => setFormOpen(true)}><Plus className="w-4 h-4" /> Create Receipt</Button>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-3">Receipt No.</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Client</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Date</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Method</th>
                  <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-3">Amount</th>
                  <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((rec, i) => (
                  <motion.tr key={rec.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-slate-50 hover:bg-blue-50/20 transition-colors group">
                    <td className="px-6 py-3.5 font-mono text-sm text-blue-600 font-semibold">{rec.receiptNumber}</td>
                    <td className="px-3 py-3.5 text-sm font-medium text-slate-800">{rec.client.name}</td>
                    <td className="px-3 py-3.5 text-sm text-slate-500">{formatDate(rec.receiptDate)}</td>
                    <td className="px-3 py-3.5 text-sm text-slate-500">{getPaymentMethodLabel(rec.paymentMethod)}</td>
                    <td className="px-3 py-3.5 text-sm font-bold text-emerald-700 text-right">{formatCurrency(rec.amount)}</td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="sm" className="p-1.5" onClick={() => setPreviewReceipt(rec)}><ReceiptIcon className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="sm" className="p-1.5" onClick={() => handleExportPDF(rec)}><Download className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="sm" className="p-1.5 text-red-400" onClick={() => handleDelete(rec.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="New Receipt" size="lg">
        <ReceiptForm clients={clients} onSave={handleSave} onClose={() => setFormOpen(false)} />
      </Modal>

      <Modal open={!!previewReceipt} onClose={() => setPreviewReceipt(null)} title="Receipt Preview" size="xl">
        {previewReceipt && (
          <div className="p-6">
            <div className="mb-4 flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="w-4 h-4" /> Print</Button>
            </div>
            <ReceiptTemplate receipt={previewReceipt} printRef={printRef} />
          </div>
        )}
      </Modal>
    </div>
  )
}
