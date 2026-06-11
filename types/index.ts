export type InvoiceStatus = 'paid' | 'unpaid' | 'partial' | 'overdue'
export type PaymentMethod = 'cash' | 'bank_transfer' | 'esewa' | 'khalti' | 'cheque'
export type DocumentType = 'invoice' | 'receipt'

export interface Client {
  id: string
  name: string
  company: string
  email: string
  phone: string
  address: string
  city: string
  country: string
  panVat?: string
  createdAt: string
}

export interface LineItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  total: number
}

export interface Invoice {
  id: string
  invoiceNumber: string
  type: DocumentType
  clientId: string
  client: Client
  invoiceDate: string
  dueDate: string
  items: LineItem[]
  subtotal: number
  vatRate: number
  vatAmount: number
  discountRate: number
  discountAmount: number
  grandTotal: number
  status: InvoiceStatus
  paymentMethod?: PaymentMethod
  paymentDate?: string
  paidAmount: number
  notes?: string
  terms?: string
  createdAt: string
  updatedAt: string
}

export interface Receipt {
  id: string
  receiptNumber: string
  invoiceId?: string
  clientId: string
  client: Client
  receiptDate: string
  amount: number
  paymentMethod: PaymentMethod
  description: string
  notes?: string
  createdAt: string
}

export interface DashboardStats {
  totalInvoices: number
  paidInvoices: number
  unpaidInvoices: number
  overdueInvoices: number
  totalRevenue: number
  pendingRevenue: number
  monthlyRevenue: MonthlyData[]
}

export interface MonthlyData {
  month: string
  revenue: number
  pending: number
  invoices: number
}
