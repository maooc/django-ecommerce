'use client'

import Link from 'next/link'
import { useApp } from './Provider'

type Product = {
  id: number
  name: string
  slug: string
  image: string | null
  description: string | null
  price: number
}

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useApp()

  const imageUrl = product.image 
    ? `/${product.image}` 
    : 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=product%20placeholder%20image%20ecommerce&image_size=square'

  return (
    <div className="product-card">
      <Link href={`/product/${product.slug}`}>
        <img 
          src={imageUrl} 
          alt={product.name}
          className="product-image"
        />
      </Link>
      <div className="product-body">
        <h3 className="product-title">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="product-price">${product.price.toFixed(2)}</div>
        <p className="product-description">{product.description}</p>
      </div>
      <div className="product-footer">
        <button 
          className="btn btn-success"
          onClick={() => addToCart(product.slug)}
        >
          Add to Cart
        </button>
      </div>
    </div>
  )
}
