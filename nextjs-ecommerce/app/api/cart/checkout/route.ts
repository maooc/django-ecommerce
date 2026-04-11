import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'

export async function POST() {
  const session = await getSession()
  session.cart = { items: [], price: 0, count: 0 }
  await session.save()

  return NextResponse.json({ message: 'Checkout completed' })
}
