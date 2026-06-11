import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  db.receipts.delete(params.id)
  return NextResponse.json({ success: true })
}
