import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET() {
  const session = await getSession()
  
  const products = await prisma.product.findMany({
    where: {
      active: true,
      slug: { in: session.cart.items }
    },
    include: { category: true }
  })

  return NextResponse.json({
    products,
    cart: session.cart
  })
}
