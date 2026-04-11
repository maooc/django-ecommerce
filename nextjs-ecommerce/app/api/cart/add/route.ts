import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function POST(request: Request) {
  const { slug } = await request.json()
  const session = await getSession()

  const product = await prisma.product.findUnique({
    where: { slug }
  })

  if (!product) {
    return NextResponse.json(
      { message: 'Product not found' },
      { status: 404 }
    )
  }

  if (session.cart.items.includes(slug)) {
    return NextResponse.json(
      { message: 'Already added to cart' },
      { status: 400 }
    )
  }

  session.cart.items.push(slug)
  session.cart.price += parseFloat(product.price.toString())
  session.cart.count += 1
  await session.save()

  return NextResponse.json({ 
    message: 'Added successfully',
    cart: session.cart
  })
}
