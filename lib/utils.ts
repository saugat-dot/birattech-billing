import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = 'NPR'): string {
  return new Intl.NumberFormat('ne-NP', {
    style: 'currency',
    currency: 'NPR',
    minimumFractionDigits: 2,
  }).format(amount).replace('NPR', 'Rs.')
}

export function formatDate(date: string | Date): string {
  return format(new Date(date), 'dd MMM yyyy')
}

export function formatDateInput(date: string | Date): string {
  return format(new Date(date), 'yyyy-MM-dd')
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'paid': return 'status-paid'
    case 'unpaid': return 'status-unpaid'
    case 'partial': return 'status-partial'
    case 'overdue': return 'status-overdue'
    default: return 'status-unpaid'
  }
}

export function getStatusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

export function getPaymentMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    cash: 'Cash',
    bank_transfer: 'Bank Transfer',
    esewa: 'eSewa',
    khalti: 'Khalti',
    cheque: 'Cheque',
  }
  return labels[method] || method
}

export function isOverdue(dueDate: string, status: string): boolean {
  return status !== 'paid' && new Date(dueDate) < new Date()
}

export function calculateInvoiceTotals(items: { quantity: number; unitPrice: number }[], vatRate: number, discountRate: number) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const discountAmount = subtotal * (discountRate / 100)
  const taxableAmount = subtotal - discountAmount
  const vatAmount = taxableAmount * (vatRate / 100)
  const grandTotal = taxableAmount + vatAmount
  return { subtotal, discountAmount, vatAmount, grandTotal }
}
