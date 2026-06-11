import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'
import { Invoice } from '@/types'

export async function GET() {
  try {
    const invoices = db.invoices.getAll()
    return NextResponse.json(invoices)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const invoice: Invoice = {
      ...body,
      id: body.id || uuidv4(),
      invoiceNumber: body.invoiceNumber || db.invoices.nextNumber(body.type || 'invoice'),
      createdAt: body.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    db.invoices.save(invoice)
    return NextResponse.json(invoice)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to save invoice' }, { status: 500 })
  }
}
