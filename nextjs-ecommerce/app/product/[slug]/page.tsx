'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Sidebar from '@/app/components/Sidebar'
import Message from '@/app/components/Message'
import { useApp } from '@/app/components/Provider'

type Category = {
  id: number
  name: string
  slug: string
}

type Review = {
  id: number
  rate: number
  review: string | null
  createdAt: string
  user: {
    username: string
  }
}

type Product = {
  id: number
  name: string
  slug: string
  image: string | null
  description: string | null
  price: number
  reviews: Review[]
}

export default function ProductDetailPage() {
  const params = useParams()
  const slug = params.slug as string
  const { addToCart, user, setMessage, refreshSession } = useApp()
  
  const [product, setProduct] = useState<Product | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [rate, setRate] = useState(10)
  const [reviewText, setReviewText] = useState('')

  useEffect(() => {
    Promise.all([
      fetch(`/api/products?slug=${slug}`).then(res => res.json()),
      fetch('/api/categories').then(res => res.json())
    ]).then(([products, cats]) => {
      if (products.length > 0) {
        setProduct(products[0])
      }
      setCategories(cats)
    })
  }, [slug])

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      setMessage({ type: 'error', text: 'Please login first' })
      setTimeout(() => setMessage(null), 3000)
      return
    }

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productSlug: slug,
          rate,
          review: reviewText
        })
      })
      const data = await res.json()
      if (res.ok) {
        setMessage({ type: 'success', text: data.message })
        setReviewText('')
        refreshSession()
        if (product) {
          setProduct({
            ...product,
            reviews: [...product.reviews, {
              ...data.review,
              user: { username: user.username }
            }]
          })
        }
      } else {
        setMessage({ type: 'error', text: data.message })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to submit review' })
    }
    setTimeout(() => setMessage(null), 3000)
  }

  if (!product) {
    return (
      <main className="main-content">
        <div className="container">
          <div className="empty-state">
            <h3>Loading...</h3>
          </div>
        </div>
      </main>
    )
  }

  const imageUrl = product.image 
    ? `/${product.image}` 
    : 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=product%20detail%20ecommerce%20shop&image_size=square'

  return (
    <main className="main-content">
      <div className="container">
        <div className="content-wrapper">
          <Sidebar categories={categories} />
          <div>
            <Message />
            <div className="product-detail">
              <div className="detail-header">
                <img 
                  src={imageUrl} 
                  alt={product.name}
                  className="detail-image"
                />
                <div className="detail-info">
                  <h1>{product.name}</h1>
                  <div className="detail-price">${product.price.toFixed(2)}</div>
                  <p className="detail-description">{product.description}</p>
                  <button 
                    className="btn btn-success btn-lg"
                    onClick={() => addToCart(product.slug)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>

              <div className="reviews-section">
                <h2>Customer Reviews</h2>
                
                <form onSubmit={handleSubmitReview} style={{ marginBottom: '2rem' }}>
                  <div className="form-group">
                    <label>Rating (1-10)</label>
                    <select 
                      value={rate} 
                      onChange={(e) => setRate(Number(e.target.value))}
                    >
                      {[1,2,3,4,5,6,7,8,9,10].map(n => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Your Review</label>
                    <textarea
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Write your review here..."
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    Submit Review
                  </button>
                </form>

                {product.reviews.length === 0 ? (
                  <p>No reviews yet. Be the first to review this product!</p>
                ) : (
                  product.reviews.map((review) => (
                    <div key={review.id} className="review-card">
                      <div className="review-header">
                        <span className="review-author">{review.user.username}</span>
                        <span className="review-rating">
                          {'★'.repeat(Math.floor(review.rate / 2))}
                          {'☆'.repeat(5 - Math.floor(review.rate / 2))}
                          ({review.rate}/10)
                        </span>
                      </div>
                      <div className="review-date">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </div>
                      <p>{review.review}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
