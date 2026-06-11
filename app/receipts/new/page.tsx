'use client'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function NewReceiptPage() {
  const router = useRouter()
  useEffect(() => { router.push('/receipts') }, [])
  return null
}
