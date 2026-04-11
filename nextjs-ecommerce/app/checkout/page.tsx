'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/app/components/Provider'

export default function CheckoutPage() {
  const router = useRouter()
  const { setMessage, refreshSession } = useApp()

  useEffect(() => {
    fetch('/api/cart/checkout', { method: 'POST' })
      .then(() => {
        setMessage({ type: 'success', text: 'Checkout completed successfully!' })
        refreshSession()
        router.push('/')
      })
  }, [])

  return (
    <main className="main-content">
      <div className="container">
        <div className="empty-state">
          <h3>Processing checkout...</h3>
        </div>
      </div>
    </main>
  )
}
