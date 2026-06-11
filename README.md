# BiratTech Billing & Invoice Generator

**Professional billing and invoice management system for BiratTech Software Solutions Nepal**

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
http://localhost:3000
```

---

## 📋 Features

### ✅ Dashboard
- Total invoices, paid, unpaid, overdue stats
- Monthly revenue & pending charts (Recharts)
- Recent invoice ledger

### ✅ Invoice Generator
- Auto-numbered: `BT-INV-YYYY-001`
- Full line items with qty & unit price
- VAT (13%), discount, subtotal, grand total
- Status: paid / unpaid / partial / overdue
- Payment methods: Cash, Bank Transfer, eSewa, Khalti, Cheque
- Preview, Print, Export PDF, Email, WhatsApp

### ✅ Receipt Generator
- Auto-numbered: `BT-RCPT-YYYY-001`
- Beautiful receipt PDF with BiratTech letterhead

### ✅ Client Database
- Store client name, company, email, phone, address, PAN/VAT
- Search, edit, delete

### ✅ Payment Tracking
- Payment ledger with balance tracking
- One-click mark as paid

### ✅ Reports
- Monthly income & pending charts
- Invoice history per year
- Top clients by revenue
- CSV export

### ✅ Document Manager
- All invoices & receipts in one place
- Preview, PDF export, delete

---

## 🏗 Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Charts | Recharts |
| Forms | React Hook Form |
| State | Zustand |
| PDF Export | jsPDF + html2canvas |
| Storage | Local JSON files (./data/) |
| Icons | Lucide React |

---

## 📁 Project Structure

```
birattech-billing/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Dashboard
│   ├── invoices/           # Invoice management
│   ├── receipts/           # Receipt management
│   ├── clients/            # Client database
│   ├── payments/           # Payment tracking
│   ├── reports/            # Reports & analytics
│   ├── documents/          # Document manager
│   └── api/                # Next.js API routes
├── components/
│   ├── layout/             # Sidebar, PageHeader
│   ├── ui/                 # Button, Card, Badge, Input, Modal, etc.
│   ├── forms/              # InvoiceForm
│   └── pdf/                # InvoiceTemplate, ReceiptTemplate
├── data/                   # JSON storage (auto-created)
│   ├── clients.json
│   ├── invoices.json
│   └── receipts.json
├── lib/
│   ├── db.ts               # JSON file database
│   └── utils.ts            # Helper utilities
├── store/
│   └── appStore.ts         # Zustand state
├── styles/
│   └── globals.css         # Global CSS + print styles
└── types/
    └── index.ts            # TypeScript types
```

---

## 🖨 PDF Export

1. Open any invoice at `/invoices/[id]`
2. Click **Export PDF** — uses html2canvas + jsPDF
3. Or click **Print** to use browser print dialog

---

## 📧 Email & WhatsApp

- Click **Email** on invoice detail → opens `mailto:` link
- Click **WhatsApp** → opens WhatsApp with pre-filled message

---

## 🏢 Company Details (BiratTech)

| Field | Value |
|---|---|
| Company | BiratTech Software Solutions Nepal |
| Email | birattech.team@gmail.com |
| Phone | 9812343362 |
| Website | www.birattech.com |
| Location | Biratnagar, Nepal |

---

## 🔧 Build for Production

```bash
npm run build
npm start
```

---

## 📄 License

© 2025 BiratTech Software Solutions Nepal. All rights reserved.
