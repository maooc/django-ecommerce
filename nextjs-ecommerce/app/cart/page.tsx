'use client'

import { useEffect, useState } from 'react'
import Sidebar from '@/app/components/Sidebar'
import ProductCard from '@/app/components/ProductCard'
import Message from '@/app/components/Message'

type Category = {
  id: number
  name: string
  slug: string
}

type Product = {
  id: number
  name: string
  slug: string
  image: string | null
  description: string | null
  price: number
}

export default function CartPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [total, setTotal] = useState(0)

  useEffect(() => {
    Promise.all([
      fetch('/api/cart').then(res => res.json()),
      fetch('/api/categories').then(res => res.json())
    ]).then(([cartData, cats]) => {
      setProducts(cartData.products)
      setTotal(cartData.cart.price)
      setCategories(cats)
    })
  }, [])

  return (
    <main className="main-content">
      <div className="container">
        <div className="content-wrapper">
          <Sidebar categories={categories} />
          <div>
            <Message />
            <h1 className="page-title">My Cart - Total: ${total.toFixed(2)}</h1>
            {products.length === 0 ? (
              <div className="empty-state">
                <h3>Your cart is empty</h3>
                <p>Start shopping to add items to your cart!</p>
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
