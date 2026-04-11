import { prisma } from '@/lib/prisma'
import Sidebar from '@/app/components/Sidebar'
import ProductCard from '@/app/components/ProductCard'
import Message from '@/app/components/Message'

export const revalidate = 0

export default async function SearchPage({
  searchParams
}: {
  searchParams: { q?: string }
}) {
  const query = searchParams.q || ''

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: {
        active: true,
        name: { contains: query }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.category.findMany({
      where: { active: true },
      orderBy: { name: 'asc' }
    })
  ])

  return (
    <main className="main-content">
      <div className="container">
        <div className="content-wrapper">
          <Sidebar categories={categories} />
          <div>
            <Message />
            <h1 className="page-title">{query} - Search Results</h1>
            {products.length === 0 ? (
              <div className="empty-state">
                <h3>No products found for "{query}"</h3>
                <p>Try a different search term</p>
              </div>
            ) : (
              <div className="products-grid">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
