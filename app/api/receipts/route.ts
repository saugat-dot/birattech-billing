import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'
import { Receipt } from '@/types'

export async function GET() {
  return NextResponse.json(db.receipts.getAll())
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const receipt: Receipt = {
      ...body,
      id: body.id || uuidv4(),
      receiptNumber: body.receiptNumber || db.receipts.nextNumber(),
      createdAt: body.createdAt || new Date().toISOString(),
    }
    db.receipts.save(receipt)
    return NextResponse.json(receipt)
  } catch {
    return NextResponse.json({ error: 'Failed to save receipt' }, { status: 500 })
  }
}
