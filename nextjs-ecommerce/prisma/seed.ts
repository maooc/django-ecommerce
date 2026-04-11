import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = await hash('password123', 10)

  const user = await prisma.user.upsert({
    where: { username: 'demo' },
    update: {},
    create: {
      username: 'demo',
      email: 'demo@example.com',
      password
    }
  })

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'electronics' },
      update: {},
      create: {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Electronic devices and gadgets',
        featured: true
      }
    }),
    prisma.category.upsert({
      where: { slug: 'clothing' },
      update: {},
      create: {
        name: 'Clothing',
        slug: 'clothing',
        description: 'Fashion apparel and accessories',
        featured: true
      }
    }),
    prisma.category.upsert({
      where: { slug: 'books' },
      update: {},
      create: {
        name: 'Books',
        slug: 'books',
        description: 'Books and reading materials',
        featured: false
      }
    })
  ])

  const products = await Promise.all([
    prisma.product.upsert({
      where: { slug: 'smartphone-x1' },
      update: {},
      create: {
        name: 'Smartphone X1',
        slug: 'smartphone-x1',
        description: 'Latest flagship smartphone with amazing camera features',
        price: 699.99,
        brand: 'TechBrand',
        categoryId: categories[0].id,
        featured: true
      }
    }),
    prisma.product.upsert({
      where: { slug: 'wireless-headphones' },
      update: {},
      create: {
        name: 'Wireless Headphones Pro',
        slug: 'wireless-headphones',
        description: 'Noise cancelling wireless headphones with premium sound',
        price: 249.99,
        brand: 'AudioMax',
        categoryId: categories[0].id,
        featured: true
      }
    }),
    prisma.product.upsert({
      where: { slug: 'denim-jacket' },
      update: {},
      create: {
        name: 'Classic Denim Jacket',
        slug: 'denim-jacket',
        description: 'Timeless denim jacket perfect for any season',
        price: 89.99,
        brand: 'FashionCo',
        categoryId: categories[1].id,
        featured: true
      }
    }),
    prisma.product.upsert({
      where: { slug: 'coding-book' },
      update: {},
      create: {
        name: 'Advanced Web Development',
        slug: 'coding-book',
        description: 'Learn modern web development techniques',
        price: 49.99,
        brand: 'TechPublishing',
        categoryId: categories[2].id,
        featured: false
      }
    }),
    prisma.product.upsert({
      where: { slug: 'smart-watch' },
      update: {},
      create: {
        name: 'Smart Watch Series 5',
        slug: 'smart-watch',
        description: 'Track your fitness and stay connected',
        price: 299.99,
        brand: 'TechBrand',
        categoryId: categories[0].id,
        featured: true
      }
    }),
    prisma.product.upsert({
      where: { slug: 't-shirt-classic' },
      update: {},
      create: {
        name: 'Classic Cotton T-Shirt',
        slug: 't-shirt-classic',
        description: 'Comfortable everyday t-shirt',
        price: 24.99,
        brand: 'FashionCo',
        categoryId: categories[1].id,
        featured: false
      }
    })
  ])

  console.log('Seed data created successfully!')
  console.log('Demo user: demo / password123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
