import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get('type') as 'invoice' | 'receipt' || 'invoice'
  const number = type === 'receipt' ? db.receipts.nextNumber() : db.invoices.nextNumber(type)
  return NextResponse.json({ number })
}
