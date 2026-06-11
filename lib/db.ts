import fs from 'fs'
import path from 'path'
import { Invoice, Client, Receipt } from '@/types'

const DATA_DIR = path.join(process.cwd(), 'data')

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
}

function readFile<T>(filename: string, defaultVal: T): T {
  ensureDir()
  const filePath = path.join(DATA_DIR, filename)
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultVal, null, 2))
    return defaultVal
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T
  } catch {
    return defaultVal
  }
}

function writeFile(filename: string, data: unknown) {
  ensureDir()
  fs.writeFileSync(path.join(DATA_DIR, filename), JSON.stringify(data, null, 2))
}

export const db = {
  invoices: {
    getAll: (): Invoice[] => readFile('invoices.json', []),
    getById: (id: string): Invoice | null => {
      const all = readFile<Invoice[]>('invoices.json', [])
      return all.find(i => i.id === id) || null
    },
    save: (invoice: Invoice) => {
      const all = readFile<Invoice[]>('invoices.json', [])
      const idx = all.findIndex(i => i.id === invoice.id)
      if (idx >= 0) all[idx] = invoice
      else all.unshift(invoice)
      writeFile('invoices.json', all)
      return invoice
    },
    delete: (id: string) => {
      const all = readFile<Invoice[]>('invoices.json', [])
      writeFile('invoices.json', all.filter(i => i.id !== id))
    },
    nextNumber: (type: 'invoice' | 'receipt'): string => {
      const year = new Date().getFullYear()
      const all = readFile<Invoice[]>('invoices.json', [])
      const prefix = type === 'invoice' ? 'BT-INV' : 'BT-RCPT'
      const filtered = all.filter(i => i.invoiceNumber.startsWith(prefix + '-' + year))
      const num = String(filtered.length + 1).padStart(3, '0')
      return `${prefix}-${year}-${num}`
    }
  },
  clients: {
    getAll: (): Client[] => readFile('clients.json', []),
    getById: (id: string): Client | null => {
      const all = readFile<Client[]>('clients.json', [])
      return all.find(c => c.id === id) || null
    },
    save: (client: Client) => {
      const all = readFile<Client[]>('clients.json', [])
      const idx = all.findIndex(c => c.id === client.id)
      if (idx >= 0) all[idx] = client
      else all.unshift(client)
      writeFile('clients.json', all)
      return client
    },
    delete: (id: string) => {
      const all = readFile<Client[]>('clients.json', [])
      writeFile('clients.json', all.filter(c => c.id !== id))
    }
  },
  receipts: {
    getAll: (): Receipt[] => readFile('receipts.json', []),
    save: (receipt: Receipt) => {
      const all = readFile<Receipt[]>('receipts.json', [])
      const idx = all.findIndex(r => r.id === receipt.id)
      if (idx >= 0) all[idx] = receipt
      else all.unshift(receipt)
      writeFile('receipts.json', all)
      return receipt
    },
    delete: (id: string) => {
      const all = readFile<Receipt[]>('receipts.json', [])
      writeFile('receipts.json', all.filter(r => r.id !== id))
    },
    nextNumber: (): string => {
      const year = new Date().getFullYear()
      const all = readFile<Receipt[]>('receipts.json', [])
      const filtered = all.filter(r => r.receiptNumber.startsWith('BT-RCPT-' + year))
      const num = String(filtered.length + 1).padStart(3, '0')
      return `BT-RCPT-${year}-${num}`
    }
  }
}
