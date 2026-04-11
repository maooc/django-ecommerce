import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function POST(request: Request) {
  const session = await getSession()

  if (!session.user) {
    return NextResponse.json(
      { message: 'Please login first' },
      { status: 401 }
    )
  }

  try {
    const { productSlug, rate, review } = await request.json()

    const product = await prisma.product.findUnique({
      where: { slug: productSlug }
    })

    if (!product) {
      return NextResponse.json(
        { message: 'Product not found' },
        { status: 404 }
      )
    }

    const newReview = await prisma.review.create({
      data: {
        productId: product.id,
        userId: session.user.id,
        rate: Math.min(10, Math.max(1, rate)),
        review
      },
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        }
      }
    })

    return NextResponse.json({ 
      message: 'Review saved',
      review: newReview
    })
  } catch (error) {
    return NextResponse.json(
      { message: 'Invalid form' },
      { status: 400 }
    )
  }
}
