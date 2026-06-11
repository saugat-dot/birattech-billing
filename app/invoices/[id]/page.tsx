'use client'
import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Invoice } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { InvoiceTemplate } from '@/components/pdf/InvoiceTemplate'
import { toast } from '@/components/ui/Toaster'
import { formatCurrency } from '@/lib/utils'
import {
  Printer, Download, Pencil, Trash2, Mail, MessageSquare, ArrowLeft, CheckCircle
} from 'lucide-react'
import Link from 'next/link'

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)
  const printRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch(`/api/invoices/${id}`)
      .then(r => r.json())
      .then(data => { setInvoice(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [id])

  const handlePrint = () => { window.print() }

  const handleExportPDF = async () => {
    try {
      const { default: jsPDF } = await import('jspdf')
      const { default: html2canvas } = await import('html2canvas')
      if (!printRef.current) return
      const canvas = await html2canvas(printRef.current, { scale: 2, useCORS: true })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      pdf.save(`${invoice?.invoiceNumber}.pdf`)
      toast('PDF exported!')
    } catch (e) {
      toast('PDF export failed', 'error')
    }
  }

  const handleMarkPaid = async () => {
    if (!invoice) return
    const updated = { ...invoice, status: 'paid' as const, paidAmount: invoice.grandTotal, paymentDate: new Date().toISOString() }
    await fetch(`/api/invoices/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updated) })
    setInvoice(updated)
    toast('Invoice marked as paid!')
  }

  const handleDelete = async () => {
    if (!confirm('Delete this invoice permanently?')) return
    await fetch(`/api/invoices/${id}`, { method: 'DELETE' })
    toast('Invoice deleted')
    router.push('/invoices')
  }

  const handleWhatsApp = () => {
    if (!invoice) return
    const msg = encodeURIComponent(`Dear ${invoice.client.name},\n\nPlease find your invoice ${invoice.invoiceNumber} for ${formatCurrency(invoice.grandTotal)}.\n\nBiratTech Software Solutions Nepal\nwww.birattech.com`)
    const phone = invoice.client.phone?.replace(/\D/g, '')
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank')
  }

  const handleEmail = () => {
    if (!invoice) return
    const subject = encodeURIComponent(`Invoice ${invoice.invoiceNumber} - BiratTech Software Solutions`)
    const body = encodeURIComponent(`Dear ${invoice.client.name},\n\nPlease find attached your invoice ${invoice.invoiceNumber} for ${formatCurrency(invoice.grandTotal)}.\n\nThank you for your business.\n\nBiratTech Software Solutions Nepal\nwww.birattech.com | 9812343362`)
    window.open(`mailto:${invoice.client.email}?subject=${subject}&body=${body}`)
  }

  if (loading) return <div className="p-8 flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
  if (!invoice) return <div className="p-8 text-center text-slate-400">Invoice not found</div>

  return (
    <div>
      <PageHeader
        title={invoice.invoiceNumber}
        subtitle={`${invoice.client.name} · ${formatCurrency(invoice.grandTotal)}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/invoices"><Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" /></Button></Link>
            {invoice.status !== 'paid' && (
              <Button variant="outline" size="sm" onClick={handleMarkPaid} className="text-emerald-600 border-emerald-300 hover:bg-emerald-50">
                <CheckCircle className="w-4 h-4" /> Mark Paid
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={handleEmail}><Mail className="w-4 h-4" /> Email</Button>
            <Button variant="outline" size="sm" onClick={handleWhatsApp}><MessageSquare className="w-4 h-4" /> WhatsApp</Button>
            <Button variant="outline" size="sm" onClick={handlePrint}><Printer className="w-4 h-4" /> Print</Button>
            <Button size="sm" onClick={handleExportPDF}><Download className="w-4 h-4" /> PDF</Button>
            <Link href={`/invoices/${id}/edit`}><Button variant="outline" size="sm"><Pencil className="w-4 h-4" /></Button></Link>
            <Button variant="danger" size="sm" onClick={handleDelete}><Trash2 className="w-4 h-4" /></Button>
          </div>
        }
      />
      <div className="p-8 no-print">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="shadow-2xl shadow-slate-200 rounded-2xl overflow-hidden border border-slate-200">
          <InvoiceTemplate invoice={invoice} printRef={printRef} />
        </motion.div>
      </div>

      {/* Print-only */}
      <div className="print-only hidden">
        <InvoiceTemplate invoice={invoice} />
      </div>
    </div>
  )
}
