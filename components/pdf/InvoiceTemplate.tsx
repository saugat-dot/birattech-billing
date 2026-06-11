'use client'
import { Invoice } from '@/types'
import { formatCurrency, formatDate, getPaymentMethodLabel } from '@/lib/utils'
import { Globe, Mail, Phone, MapPin } from 'lucide-react'

interface InvoiceTemplateProps {
  invoice: Invoice
  printRef?: React.RefObject<HTMLDivElement>
}

export function InvoiceTemplate({ invoice, printRef }: InvoiceTemplateProps) {
  const isPaid = invoice.status === 'paid'

  return (
    <div
      ref={printRef}
      className="invoice-page bg-white relative"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Watermark */}
      <div className="watermark">BiratTech</div>

      {/* Header */}
      <div className="flex items-start justify-between pb-6 border-b-2 border-[#0057B8] relative z-10">
        {/* Left: Logo + Company */}
        <div className="flex items-center">
          <img
            src="/logo.png"
            alt="BiratTech Logo"
            className="h-20 w-auto object-contain"
          />
        </div>

        {/* Right: Contact */}
        <div className="text-right text-xs text-slate-600 space-y-1">
          <div className="flex items-center justify-end gap-1.5">
            <span>birattech.team@gmail.com</span>
            <Mail className="w-3 h-3 text-[#0057B8]" />
          </div>
          <div className="flex items-center justify-end gap-1.5">
            <span>9812343362</span>
            <Phone className="w-3 h-3 text-[#0057B8]" />
          </div>
          <div className="flex items-center justify-end gap-1.5">
            <span>www.birattech.com</span>
            <Globe className="w-3 h-3 text-[#0057B8]" />
          </div>
          <div className="flex items-center justify-end gap-1.5">
            <span>Biratnagar, Nepal</span>
            <MapPin className="w-3 h-3 text-[#0057B8]" />
          </div>
        </div>
      </div>

      {/* Invoice Title Row */}
      <div className="flex items-center justify-between mt-6 mb-6">
        <div>
          <h2 className="text-3xl font-bold text-[#001E4E] tracking-tight" style={{ fontFamily: 'Sora, sans-serif' }}>
            {invoice.type === 'receipt' ? 'RECEIPT' : 'INVOICE'}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5 font-mono">{invoice.invoiceNumber}</p>
        </div>
        {/* Status stamp */}
        <div className={`
          px-5 py-2 rounded-lg border-2 font-bold text-sm uppercase tracking-widest
          ${isPaid
            ? 'border-emerald-500 text-emerald-600 bg-emerald-50'
            : invoice.status === 'overdue'
              ? 'border-red-500 text-red-600 bg-red-50'
              : invoice.status === 'partial'
                ? 'border-amber-500 text-amber-600 bg-amber-50'
                : 'border-blue-400 text-blue-600 bg-blue-50'
          }
          rotate-[-3deg]
        `}>
          {invoice.status}
        </div>
      </div>

      {/* Bill To + Invoice Details */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Bill To</p>
          <p className="font-bold text-slate-900 text-base">{invoice.client.name}</p>
          {invoice.client.company && <p className="text-sm text-slate-600">{invoice.client.company}</p>}
          {invoice.client.address && <p className="text-sm text-slate-500">{invoice.client.address}</p>}
          {invoice.client.city && <p className="text-sm text-slate-500">{invoice.client.city}</p>}
          {invoice.client.email && <p className="text-sm text-slate-500">{invoice.client.email}</p>}
          {invoice.client.phone && <p className="text-sm text-slate-500">{invoice.client.phone}</p>}
          {invoice.client.panVat && <p className="text-xs text-slate-400 mt-1">PAN/VAT: {invoice.client.panVat}</p>}
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Invoice Details</p>
          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Invoice No.</span>
              <span className="font-semibold font-mono text-slate-800">{invoice.invoiceNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Issue Date</span>
              <span className="font-semibold text-slate-800">{formatDate(invoice.invoiceDate)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Due Date</span>
              <span className="font-semibold text-slate-800">{formatDate(invoice.dueDate)}</span>
            </div>
            {invoice.paymentMethod && (
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Payment</span>
                <span className="font-semibold text-slate-800">{getPaymentMethodLabel(invoice.paymentMethod)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full mb-6" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr className="bg-[#001E4E] text-white">
            <th className="text-left py-2.5 px-4 text-[11px] font-semibold tracking-wider uppercase rounded-tl-lg">#</th>
            <th className="text-left py-2.5 px-4 text-[11px] font-semibold tracking-wider uppercase">Description</th>
            <th className="text-center py-2.5 px-4 text-[11px] font-semibold tracking-wider uppercase">Qty</th>
            <th className="text-right py-2.5 px-4 text-[11px] font-semibold tracking-wider uppercase">Unit Price</th>
            <th className="text-right py-2.5 px-4 text-[11px] font-semibold tracking-wider uppercase rounded-tr-lg">Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, i) => (
            <tr key={item.id} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
              <td className="py-3 px-4 text-xs text-slate-400 font-mono">{String(i + 1).padStart(2, '0')}</td>
              <td className="py-3 px-4 text-sm text-slate-800">{item.description}</td>
              <td className="py-3 px-4 text-sm text-center text-slate-600">{item.quantity}</td>
              <td className="py-3 px-4 text-sm text-right text-slate-600">{formatCurrency(item.unitPrice)}</td>
              <td className="py-3 px-4 text-sm text-right font-semibold text-slate-800">{formatCurrency(item.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mb-8">
        <div className="w-72">
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-medium text-slate-800">{formatCurrency(invoice.subtotal)}</span>
            </div>
            {invoice.discountRate > 0 && (
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Discount ({invoice.discountRate}%)</span>
                <span className="font-medium text-red-500">-{formatCurrency(invoice.discountAmount)}</span>
              </div>
            )}
            {invoice.vatRate > 0 && (
              <div className="flex justify-between py-1">
                <span className="text-slate-500">VAT ({invoice.vatRate}%)</span>
                <span className="font-medium text-slate-800">{formatCurrency(invoice.vatAmount)}</span>
              </div>
            )}
            <div className="flex justify-between py-3 px-3 bg-[#001E4E] text-white rounded-lg mt-2">
              <span className="font-bold text-sm">Grand Total</span>
              <span className="font-bold text-base">{formatCurrency(invoice.grandTotal)}</span>
            </div>
            {invoice.status === 'partial' && invoice.paidAmount > 0 && (
              <>
                <div className="flex justify-between py-1 text-emerald-600">
                  <span>Amount Paid</span>
                  <span className="font-medium">{formatCurrency(invoice.paidAmount)}</span>
                </div>
                <div className="flex justify-between py-1 text-red-600">
                  <span>Balance Due</span>
                  <span className="font-semibold">{formatCurrency(invoice.grandTotal - invoice.paidAmount)}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Notes & Terms */}
      {(invoice.notes || invoice.terms) && (
        <div className="grid grid-cols-2 gap-6 mb-8 text-xs">
          {invoice.notes && (
            <div>
              <p className="font-bold text-slate-500 uppercase tracking-wider mb-1.5">Notes</p>
              <p className="text-slate-600 leading-relaxed">{invoice.notes}</p>
            </div>
          )}
          {invoice.terms && (
            <div>
              <p className="font-bold text-slate-500 uppercase tracking-wider mb-1.5">Terms & Conditions</p>
              <p className="text-slate-600 leading-relaxed">{invoice.terms}</p>
            </div>
          )}
        </div>
      )}


      {/* Signature area */}
      <div className="grid grid-cols-2 mt-8">

        {/* Left */}
        <div className="flex items-end">
          <div>
            <div className="w-56 border-t border-slate-300"></div>
            <p className="text-xs text-slate-400 mt-1">
              Client Signature
            </p>
          </div>
        </div>

        {/* Right */}
        <div className="flex flex-col items-end">

          {/* QR */}
          <div className="text-center mb-6">
            <img
              src="/qr.png"
              alt="Payment QR"
              className="w-28 h-28 mx-auto"
            />

            <p className="text-[10px] text-slate-500 mt-1">
              Scan to Pay
            </p>

            <p className="text-[10px] font-medium text-slate-700">
              eSewa / Khalti
            </p>
          </div>

          {/* Stamp + Signature */}
          <div className="relative w-64">

            <img
              src="/stamp.png"
              alt="Stamp"
              className="absolute right-6 top-0 w-20 opacity-80"
            />

            <img
              src="/signature.png"
              alt="Signature"
              className="relative z-10 h-14 w-auto mt-5"
            />

            <div className="border-t border-slate-300 mt-2"></div>

            <p className="text-xs text-slate-500 mt-1">
              Authorized Signature
            </p>

            <p className="text-xs font-medium text-slate-700">
              BiratTech Software Solutions Nepal
            </p>

          </div>

        </div>

      </div>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 bg-[#0057B8] py-2.5 flex items-center justify-center" style={{ margin: 0, width: '100%' }}>
        <p className="text-white text-[11px] font-semibold tracking-wide">
          www.birattech.com
        </p>
      </div>
    </div>
  )
}
