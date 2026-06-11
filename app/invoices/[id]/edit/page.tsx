'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Invoice } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { InvoiceForm } from '@/components/forms/InvoiceForm'

export default function EditInvoicePage() {
  const { id } = useParams<{ id: string }>()
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/invoices/${id}`)
      .then(r => r.json())
      .then(data => { setInvoice(data); setLoading(false) })
  }, [id])

  if (loading) return <div className="p-8 flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
  if (!invoice) return <div className="p-8 text-center text-slate-400">Invoice not found</div>

  return (
    <div>
      <PageHeader title={`Edit ${invoice.invoiceNumber}`} subtitle="Update invoice details" />
      <InvoiceForm invoice={invoice} />
    </div>
  )
}
