import { prisma } from '@/lib/prisma'
import Sidebar from './components/Sidebar'
import ProductCard from './components/ProductCard'
import Message from './components/Message'

export const revalidate = 0

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { active: true },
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
            <h1 className="page-title">Featured Products</h1>
            {products.length === 0 ? (
              <div className="empty-state">
                <h3>No products available</h3>
                <p>Check back later for new products!</p>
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
