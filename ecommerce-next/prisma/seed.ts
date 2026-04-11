import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Check if data already exists
  const existingCategories = await prisma.category.count()
  if (existingCategories > 0) {
    console.log('Database already seeded!')
    return
  }

  // Create categories
  const electronics = await prisma.category.create({
    data: {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Electronic devices and gadgets',
      featured: true,
    },
  })

  const clothing = await prisma.category.create({
    data: {
      name: 'Clothing',
      slug: 'clothing',
      description: 'Fashion and apparel',
      featured: true,
    },
  })

  const books = await prisma.category.create({
    data: {
      name: 'Books',
      slug: 'books',
      description: 'Physical and digital books',
      featured: false,
    },
  })

  // Create products
  await prisma.product.createMany({
    data: [
      {
        name: 'Smartphone X12',
        slug: 'smartphone-x12',
        description: 'Latest smartphone with advanced features',
        price: 699.99,
        brand: 'TechCorp',
        shipping: 'Free shipping',
        categoryId: electronics.id,
        featured: true,
      },
      {
        name: 'Laptop Pro 15',
        slug: 'laptop-pro-15',
        description: 'High-performance laptop for professionals',
        price: 1299.99,
        brand: 'CompuTech',
        shipping: 'Free shipping',
        categoryId: electronics.id,
        featured: true,
      },
      {
        name: 'Wireless Headphones',
        slug: 'wireless-headphones',
        description: 'Premium noise-cancelling headphones',
        price: 199.99,
        brand: 'AudioMax',
        shipping: 'Standard shipping',
        categoryId: electronics.id,
        featured: false,
      },
      {
        name: 'Cotton T-Shirt',
        slug: 'cotton-t-shirt',
        description: 'Comfortable 100% cotton t-shirt',
        price: 29.99,
        brand: 'FashionCo',
        shipping: 'Standard shipping',
        categoryId: clothing.id,
        featured: true,
      },
      {
        name: 'Denim Jeans',
        slug: 'denim-jeans',
        description: 'Classic fit denim jeans',
        price: 59.99,
        brand: 'DenimWorks',
        shipping: 'Standard shipping',
        categoryId: clothing.id,
        featured: false,
      },
      {
        name: 'Programming Guide',
        slug: 'programming-guide',
        description: 'Complete guide to modern programming',
        price: 49.99,
        brand: 'BookHouse',
        shipping: 'Standard shipping',
        categoryId: books.id,
        featured: true,
      },
      {
        name: 'Science Fiction Novel',
        slug: 'science-fiction-novel',
        description: 'Bestselling sci-fi adventure',
        price: 19.99,
        brand: 'BookHouse',
        shipping: 'Standard shipping',
        categoryId: books.id,
        featured: false,
      },
    ],
  })

  // Create test user
  const hashedPassword = await bcrypt.hash('testpassword123', 10)
  await prisma.user.create({
    data: {
      username: 'testuser',
      email: 'test@example.com',
      password: hashedPassword,
    },
  })

  console.log('Seed data created successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
