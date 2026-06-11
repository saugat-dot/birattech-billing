import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'
import { Client } from '@/types'

export async function GET() {
  return NextResponse.json(db.clients.getAll())
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const client: Client = {
      ...body,
      id: body.id || uuidv4(),
      createdAt: body.createdAt || new Date().toISOString(),
    }
    db.clients.save(client)
    return NextResponse.json(client)
  } catch {
    return NextResponse.json({ error: 'Failed to save client' }, { status: 500 })
  }
}
