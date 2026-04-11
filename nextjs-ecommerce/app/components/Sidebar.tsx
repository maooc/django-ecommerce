'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'

type Category = {
  id: number
  name: string
  slug: string
}

export default function Sidebar({ categories }: { categories: Category[] }) {
  const params = useParams()
  const currentSlug = params?.slug as string

  return (
    <aside className="sidebar">
      <h2>Ecommerce Shop</h2>
      <div className="category-list">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/category/${category.slug}`}
            className={`category-item ${currentSlug === category.slug ? 'active' : ''}`}
          >
            {category.name}
          </Link>
        ))}
      </div>
    </aside>
  )
}
