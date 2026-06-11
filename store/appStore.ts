import { create } from 'zustand'
import { Invoice, Client, Receipt } from '@/types'

interface AppState {
  invoices: Invoice[]
  clients: Client[]
  receipts: Receipt[]
  loading: boolean
  
  setInvoices: (invoices: Invoice[]) => void
  setClients: (clients: Client[]) => void
  setReceipts: (receipts: Receipt[]) => void
  setLoading: (loading: boolean) => void
  
  addInvoice: (invoice: Invoice) => void
  updateInvoice: (invoice: Invoice) => void
  removeInvoice: (id: string) => void
  
  addClient: (client: Client) => void
  updateClient: (client: Client) => void
  removeClient: (id: string) => void
  
  addReceipt: (receipt: Receipt) => void
  removeReceipt: (id: string) => void
}

export const useAppStore = create<AppState>((set) => ({
  invoices: [],
  clients: [],
  receipts: [],
  loading: false,

  setInvoices: (invoices) => set({ invoices }),
  setClients: (clients) => set({ clients }),
  setReceipts: (receipts) => set({ receipts }),
  setLoading: (loading) => set({ loading }),

  addInvoice: (invoice) => set((s) => ({ invoices: [invoice, ...s.invoices] })),
  updateInvoice: (invoice) => set((s) => ({
    invoices: s.invoices.map(i => i.id === invoice.id ? invoice : i)
  })),
  removeInvoice: (id) => set((s) => ({ invoices: s.invoices.filter(i => i.id !== id) })),

  addClient: (client) => set((s) => ({ clients: [client, ...s.clients] })),
  updateClient: (client) => set((s) => ({
    clients: s.clients.map(c => c.id === client.id ? client : c)
  })),
  removeClient: (id) => set((s) => ({ clients: s.clients.filter(c => c.id !== id) })),

  addReceipt: (receipt) => set((s) => ({ receipts: [receipt, ...s.receipts] })),
  removeReceipt: (id) => set((s) => ({ receipts: s.receipts.filter(r => r.id !== id) })),
}))
