import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q') || ''
  const categorySlug = searchParams.get('category')
  const slug = searchParams.get('slug')

  let where: any = { active: true }

  if (q) {
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } }
    ]
  }

  if (categorySlug) {
    where.category = { slug: categorySlug }
  }

  if (slug) {
    where.slug = slug
  }

  const products = await prisma.product.findMany({
    where,
    include: {
      category: true,
      reviews: {
        include: {
          user: {
            select: {
              id: true,
              username: true
            }
          }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return NextResponse.json(products)
}
