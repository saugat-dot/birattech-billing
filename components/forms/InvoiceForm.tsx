'use client'
import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Plus, Trash2, Save, Eye, ChevronDown, ChevronUp } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Invoice, Client, LineItem } from '@/types'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { formatCurrency, calculateInvoiceTotals, formatDateInput } from '@/lib/utils'
import { toast } from '@/components/ui/Toaster'
import { v4 as uuidv4 } from 'uuid'

interface InvoiceFormProps {
  invoice?: Invoice
  onPreview?: (invoice: Invoice) => void
}

export function InvoiceForm({ invoice, onPreview }: InvoiceFormProps) {
  const router = useRouter()
  const [clients, setClients] = useState<Client[]>([])
  const [saving, setSaving] = useState(false)
  const [nextNumber, setNextNumber] = useState('')
  const isEdit = !!invoice

  const { register, handleSubmit, watch, setValue, control, formState: { errors } } = useForm({
    defaultValues: invoice ? {
      ...invoice,
      invoiceDate: formatDateInput(invoice.invoiceDate),
      dueDate: formatDateInput(invoice.dueDate),
    } : {
      type: 'invoice',
      invoiceDate: formatDateInput(new Date()),
      dueDate: formatDateInput(new Date(Date.now() + 30 * 86400000)),
      status: 'unpaid',
      vatRate: 13,
      discountRate: 0,
      paidAmount: 0,
      notes: '',
      terms: 'Payment is due within 30 days of invoice date. Late payments may incur a 2% monthly charge.',
      items: [{ id: uuidv4(), description: '', quantity: 1, unitPrice: 0, total: 0 }],
    }
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const watchItems = watch('items')
  const watchVat = watch('vatRate') || 0
  const watchDiscount = watch('discountRate') || 0
  const watchClientId = watch('clientId')
  const watchType = watch('type')

  const totals = calculateInvoiceTotals(
    (watchItems || []).map((i: any) => ({ quantity: Number(i.quantity) || 0, unitPrice: Number(i.unitPrice) || 0 })),
    Number(watchVat),
    Number(watchDiscount)
  )

  useEffect(() => {
    fetch('/api/clients').then(r => r.json()).then(setClients)
    if (!isEdit) {
      fetch('/api/next-number?type=invoice').then(r => r.json()).then(d => {
        setNextNumber(d.number)
        setValue('invoiceNumber', d.number)
      })
    }
  }, [])

  // Update item totals
  useEffect(() => {
    watchItems?.forEach((item: any, i: number) => {
      const total = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0)
      setValue(`items.${i}.total`, total)
    })
  }, [JSON.stringify(watchItems?.map((i: any) => ({ q: i.quantity, u: i.unitPrice })))])

  const onSubmit = async (data: any) => {
    setSaving(true)
    const selectedClient = clients.find(c => c.id === data.clientId)
    if (!selectedClient && !invoice?.client) {
      toast('Please select a client', 'error')
      setSaving(false)
      return
    }

    const payload: Invoice = {
      ...data,
      id: invoice?.id || uuidv4(),
      client: selectedClient || invoice!.client,
      invoiceNumber: data.invoiceNumber || nextNumber,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      vatAmount: totals.vatAmount,
      grandTotal: totals.grandTotal,
      items: data.items.map((item: any) => ({
        ...item,
        id: item.id || uuidv4(),
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        total: Number(item.quantity) * Number(item.unitPrice),
      })),
      paidAmount: Number(data.paidAmount) || 0,
      vatRate: Number(data.vatRate),
      discountRate: Number(data.discountRate),
      createdAt: invoice?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    try {
      const url = isEdit ? `/api/invoices/${invoice.id}` : '/api/invoices'
      const method = isEdit ? 'PUT' : 'POST'
      const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const saved = await r.json()
      toast(isEdit ? 'Invoice updated!' : 'Invoice created!')
      router.push(`/invoices/${saved.id}`)
    } catch {
      toast('Failed to save invoice', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handlePreview = () => {
    const data = watch()
    const selectedClient = clients.find(c => c.id === data.clientId)
    if (!selectedClient && !invoice?.client) { toast('Select a client first', 'error'); return }
    const payload: Invoice = {
      ...data as any,
      client: selectedClient || invoice!.client,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      vatAmount: totals.vatAmount,
      grandTotal: totals.grandTotal,
    }
    onPreview?.(payload)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6 max-w-5xl">
      {/* Header Details */}
      <Card>
        <CardHeader><CardTitle>Invoice Details</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5 block">Type</label>
              <Select {...register('type')}>
                <option value="invoice">Invoice</option>
                <option value="receipt">Receipt</option>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5 block">Invoice No.</label>
              <Input {...register('invoiceNumber')} placeholder={nextNumber} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5 block">Invoice Date</label>
              <Input type="date" {...register('invoiceDate', { required: true })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5 block">Due Date</label>
              <Input type="date" {...register('dueDate', { required: true })} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Client */}
      <Card>
        <CardHeader><CardTitle>Client</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5 block">Select Client</label>
              <Select {...register('clientId', { required: true })}>
                <option value="">-- Choose Client --</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ''}</option>
                ))}
              </Select>
              {errors.clientId && <p className="text-red-500 text-xs mt-1">Client is required</p>}
              <p className="text-xs text-slate-400 mt-2">
                No client? <a href="/clients" className="text-blue-600 underline">Add one here</a>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Line Items */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Line Items</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={() => append({ id: uuidv4(), description: '', quantity: 1, unitPrice: 0, total: 0 })}>
            <Plus className="w-3.5 h-3.5" /> Add Item
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left text-xs font-semibold text-slate-400 px-4 py-3 uppercase tracking-wide w-1/2">Description</th>
                <th className="text-center text-xs font-semibold text-slate-400 px-3 py-3 uppercase tracking-wide w-20">Qty</th>
                <th className="text-right text-xs font-semibold text-slate-400 px-3 py-3 uppercase tracking-wide w-32">Unit Price</th>
                <th className="text-right text-xs font-semibold text-slate-400 px-3 py-3 uppercase tracking-wide w-32">Total</th>
                <th className="w-10 px-3 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {fields.map((field, i) => {
                const qty = Number(watchItems?.[i]?.quantity) || 0
                const price = Number(watchItems?.[i]?.unitPrice) || 0
                const total = qty * price
                return (
                  <tr key={field.id} className="border-b border-slate-50">
                    <td className="px-4 py-2">
                      <Input {...register(`items.${i}.description`, { required: true })} placeholder="Service / product description" />
                    </td>
                    <td className="px-3 py-2">
                      <Input type="number" min="1" step="1" {...register(`items.${i}.quantity`)} className="text-center" />
                    </td>
                    <td className="px-3 py-2">
                      <Input type="number" min="0" step="0.01" {...register(`items.${i}.unitPrice`)} className="text-right" />
                    </td>
                    <td className="px-3 py-2 text-right text-sm font-semibold text-slate-700">
                      {formatCurrency(total)}
                    </td>
                    <td className="px-3 py-2 text-center">
                      {fields.length > 1 && (
                        <button type="button" onClick={() => remove(i)} className="text-slate-300 hover:text-red-400 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Totals */}
          <div className="flex justify-end px-4 py-4">
            <div className="w-72 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-medium">{formatCurrency(totals.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Discount</span>
                  <Input type="number" min="0" max="100" step="0.5" {...register('discountRate')} className="w-16 text-center py-1 text-xs" />
                  <span className="text-slate-400 text-xs">%</span>
                </div>
                <span className="text-red-500 font-medium">-{formatCurrency(totals.discountAmount)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">VAT</span>
                  <Input type="number" min="0" max="100" step="0.5" {...register('vatRate')} className="w-16 text-center py-1 text-xs" />
                  <span className="text-slate-400 text-xs">%</span>
                </div>
                <span className="font-medium">{formatCurrency(totals.vatAmount)}</span>
              </div>
              <div className="flex justify-between py-2 px-3 bg-[#001E4E] text-white rounded-lg">
                <span className="font-bold text-sm">Grand Total</span>
                <span className="font-bold">{formatCurrency(totals.grandTotal)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status & Payment */}
      <Card>
        <CardHeader><CardTitle>Payment & Status</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5 block">Status</label>
              <Select {...register('status')}>
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
                <option value="overdue">Overdue</option>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5 block">Payment Method</label>
              <Select {...register('paymentMethod')}>
                <option value="">-- Not Specified --</option>
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="esewa">eSewa</option>
                <option value="khalti">Khalti</option>
                <option value="cheque">Cheque</option>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5 block">Paid Amount</label>
              <Input type="number" min="0" step="0.01" {...register('paidAmount')} placeholder="0.00" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5 block">Payment Date</label>
              <Input type="date" {...register('paymentDate')} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes & Terms */}
      <Card>
        <CardHeader><CardTitle>Notes & Terms</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5 block">Notes</label>
              <textarea
                {...register('notes')}
                rows={3}
                className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                placeholder="Any additional notes..."
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5 block">Terms & Conditions</label>
              <textarea
                {...register('terms')}
                rows={3}
                className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                placeholder="Payment terms..."
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center gap-3 pb-4">
        <Button type="submit" disabled={saving} size="lg">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : isEdit ? 'Update Invoice' : 'Save Invoice'}
        </Button>
        {onPreview && (
          <Button type="button" variant="outline" size="lg" onClick={handlePreview}>
            <Eye className="w-4 h-4" /> Preview
          </Button>
        )}
        <Button type="button" variant="ghost" size="lg" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
