import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

export interface Category {
  id: number
  name: string
  slug: string
  image: string | null
  description: string | null
  featured: boolean
  active: boolean
  created: Date
  modified: Date
}

export interface Product {
  id: number
  name: string
  slug: string
  image: string | null
  brand: string | null
  shipping: string | null
  description: string | null
  price: number
  categoryId: number
  featured: boolean
  active: boolean
  created: Date
  modified: Date
  category?: Category
  reviews?: Review[]
}

export interface User {
  id: number
  username: string
  email: string
  password: string
  isActive: boolean
  dateJoined: Date
  updatedAt: Date
}

export interface Review {
  id: number
  productId: number
  userId: number
  rate: number
  review: string | null
  created: Date
  active: boolean
  user?: User
}

// Get all active categories
export async function getCategories(): Promise<Category[]> {
  const categories = await prisma.category.findMany({
    where: { active: true },
    orderBy: { name: 'asc' },
  })
  return categories as Category[]
}

// Get category by slug
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const category = await prisma.category.findUnique({
    where: { slug, active: true },
  })
  return category as Category | null
}

// Get all active products
export async function getProducts(): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: { active: true },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  })
  return products as Product[]
}

// Get products by category
export async function getProductsByCategory(categoryId: number): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: { active: true, categoryId },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  })
  return products as Product[]
}

// Search products
export async function searchProducts(query: string): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: {
      active: true,
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ],
    },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  })
  return products as Product[]
}

// Get product by slug
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const product = await prisma.product.findUnique({
    where: { slug, active: true },
    include: {
      category: true,
      reviews: {
        where: { active: true },
        include: { user: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  })
  return product as Product | null
}

// Get products by slugs (for cart)
export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  if (slugs.length === 0) return []
  
  const products = await prisma.product.findMany({
    where: {
      active: true,
      slug: { in: slugs },
    },
    include: { category: true },
  })
  return products as Product[]
}

// Create review
export async function createReview(
  productId: number,
  userId: number,
  rate: number,
  reviewText: string
): Promise<void> {
  await prisma.review.create({
    data: {
      productId,
      userId,
      rate,
      review: reviewText,
    },
  })
}

// User functions
export async function getUserByUsername(username: string): Promise<User | null> {
  const user = await prisma.user.findUnique({
    where: { username },
  })
  return user as User | null
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const user = await prisma.user.findUnique({
    where: { email },
  })
  return user as User | null
}

export async function createUser(username: string, email: string, password: string): Promise<void> {
  const hashedPassword = await bcrypt.hash(password, 10)
  await prisma.user.create({
    data: {
      username,
      email,
      password: hashedPassword,
    },
  })
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}
