'use client'
import { useState } from 'react'
import { Invoice } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { InvoiceForm } from '@/components/forms/InvoiceForm'
import { Modal } from '@/components/ui/Modal'
import { InvoiceTemplate } from '@/components/pdf/InvoiceTemplate'
import { Button } from '@/components/ui/Button'
import { Printer } from 'lucide-react'

export default function NewInvoicePage() {
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null)

  const handlePrint = () => {
    window.print()
  }

  return (
    <div>
      <PageHeader title="New Invoice" subtitle="Create a new invoice for your client" />
      <InvoiceForm onPreview={setPreviewInvoice} />

      <Modal
        open={!!previewInvoice}
        onClose={() => setPreviewInvoice(null)}
        title="Invoice Preview"
        size="2xl"
      >
        <div className="p-6">
          <div className="mb-4 flex justify-end">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="w-4 h-4" /> Print
            </Button>
          </div>
          {previewInvoice && <InvoiceTemplate invoice={previewInvoice} />}
        </div>
      </Modal>
    </div>
  )
}
