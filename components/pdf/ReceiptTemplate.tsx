'use client'
import { Receipt } from '@/types'
import { formatCurrency, formatDate, getPaymentMethodLabel } from '@/lib/utils'
import { Globe, Mail, Phone, MapPin, CheckCircle } from 'lucide-react'

interface ReceiptTemplateProps {
  receipt: Receipt
  printRef?: React.RefObject<HTMLDivElement>
}

export function ReceiptTemplate({ receipt, printRef }: ReceiptTemplateProps) {
  return (
    <div
      ref={printRef}
      className="invoice-page bg-white relative"
      style={{ fontFamily: "'DM Sans', sans-serif", maxWidth: '600px', margin: '0 auto' }}
    >
      {/* Watermark */}
      <div className="watermark">BiratTech</div>

      {/* Header */}
      <div className="flex items-start justify-between pb-6 border-b-2 border-[#0057B8] relative z-10">

        {/* Left: Logo */}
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

      {/* Receipt title */}
      <div className="text-center my-8">
        <div className="flex items-center justify-center gap-2 mb-2">
          <CheckCircle className="w-8 h-8 text-emerald-500" />
        </div>
        <h2 className="text-3xl font-bold text-[#001E4E]" style={{ fontFamily: 'Sora, sans-serif' }}>PAYMENT RECEIPT</h2>
        <p className="text-sm text-slate-400 font-mono mt-1">{receipt.receiptNumber}</p>
      </div>

      {/* Receipt box */}
      <div className="bg-slate-50 rounded-2xl p-6 mb-6 border border-slate-200">
        <div className="grid grid-cols-2 gap-y-4 text-sm">
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-0.5">Received From</p>
            <p className="font-bold text-slate-900">{receipt.client.name}</p>
            {receipt.client.company && <p className="text-slate-500">{receipt.client.company}</p>}
          </div>
          <div className="text-right">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-0.5">Receipt Date</p>
            <p className="font-bold text-slate-900">{formatDate(receipt.receiptDate)}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-0.5">Payment Method</p>
            <p className="font-semibold text-slate-700">{getPaymentMethodLabel(receipt.paymentMethod)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-0.5">Amount Received</p>
            <p className="font-bold text-2xl text-[#0057B8]">{formatCurrency(receipt.amount)}</p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200">
          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-0.5">Description</p>
          <p className="text-sm text-slate-700">{receipt.description}</p>
        </div>

        {receipt.notes && (
          <div className="mt-3">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-0.5">Notes</p>
            <p className="text-xs text-slate-500">{receipt.notes}</p>
          </div>
        )}
      </div>

      {/* Amount in big */}
      <div className="text-center py-4 mb-8 bg-[#001E4E] rounded-2xl">
        <p className="text-blue-300 text-xs font-semibold uppercase tracking-widest mb-1">Total Amount Received</p>
        <p className="text-white text-4xl font-bold" style={{ fontFamily: 'Sora, sans-serif' }}>{formatCurrency(receipt.amount)}</p>
      </div>

      {/* Signature */}
      <div className="grid grid-cols-2 gap-6 mt-8">
        <div className="border-t border-slate-300 pt-2 mt-6">
          <p className="text-xs text-slate-400">Received By (Client)</p>
        </div>
        <div className="border-t border-slate-300 pt-2 mt-6">
          <p className="text-xs text-slate-400">Authorized Signature</p>
          <p className="text-xs text-slate-600 font-medium">BiratTech Software Solutions Nepal</p>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 bg-[#0057B8] py-2 text-center">
        <p className="text-white text-[11px] font-semibold">www.birattech.com</p>
      </div>
    </div>
  )
}
