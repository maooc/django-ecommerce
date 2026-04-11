import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'
import { readFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const sqlite = new Database('./prisma/dev.db')

async function main() {
  // Check if data already exists
  try {
    const result = sqlite.prepare('SELECT COUNT(*) as count FROM categories').get()
    if (result.count > 0) {
      console.log('Database already seeded!')
      return
    }
  } catch (e) {
    // Table doesn't exist, run migration
    const migrationSQL = readFileSync(join(__dirname, 'migrations/20260411053024_init/migration.sql'), 'utf-8')
    sqlite.exec(migrationSQL)
    console.log('Migration applied!')
  }

  // Create categories
  const catStmt = sqlite.prepare(
    "INSERT INTO categories (name, slug, description, featured, active, created, modified) VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))"
  )

  const electronicsResult = catStmt.run('Electronics', 'electronics', 'Electronic devices and gadgets', 1, 1)
  const clothingResult = catStmt.run('Clothing', 'clothing', 'Fashion and apparel', 1, 1)
  const booksResult = catStmt.run('Books', 'books', 'Physical and digital books', 0, 1)

  const electronicsId = Number(electronicsResult.lastInsertRowid)
  const clothingId = Number(clothingResult.lastInsertRowid)
  const booksId = Number(booksResult.lastInsertRowid)

  // Create products
  const productStmt = sqlite.prepare(
    "INSERT INTO products (name, slug, description, price, brand, shipping, category_id, featured, active, created, modified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))"
  )

  const products = [
    {
      name: 'Smartphone X12',
      slug: 'smartphone-x12',
      description: 'Latest smartphone with advanced features',
      price: 699.99,
      brand: 'TechCorp',
      shipping: 'Free shipping',
      categoryId: electronicsId,
      featured: 1,
    },
    {
      name: 'Laptop Pro 15',
      slug: 'laptop-pro-15',
      description: 'High-performance laptop for professionals',
      price: 1299.99,
      brand: 'CompuTech',
      shipping: 'Free shipping',
      categoryId: electronicsId,
      featured: 1,
    },
    {
      name: 'Wireless Headphones',
      slug: 'wireless-headphones',
      description: 'Premium noise-cancelling headphones',
      price: 199.99,
      brand: 'AudioMax',
      shipping: 'Standard shipping',
      categoryId: electronicsId,
      featured: 0,
    },
    {
      name: 'Cotton T-Shirt',
      slug: 'cotton-t-shirt',
      description: 'Comfortable 100% cotton t-shirt',
      price: 29.99,
      brand: 'FashionCo',
      shipping: 'Standard shipping',
      categoryId: clothingId,
      featured: 1,
    },
    {
      name: 'Denim Jeans',
      slug: 'denim-jeans',
      description: 'Classic fit denim jeans',
      price: 59.99,
      brand: 'DenimWorks',
      shipping: 'Standard shipping',
      categoryId: clothingId,
      featured: 0,
    },
    {
      name: 'Programming Guide',
      slug: 'programming-guide',
      description: 'Complete guide to modern programming',
      price: 49.99,
      brand: 'BookHouse',
      shipping: 'Standard shipping',
      categoryId: booksId,
      featured: 1,
    },
    {
      name: 'Science Fiction Novel',
      slug: 'science-fiction-novel',
      description: 'Bestselling sci-fi adventure',
      price: 19.99,
      brand: 'BookHouse',
      shipping: 'Standard shipping',
      categoryId: booksId,
      featured: 0,
    },
  ]

  for (const item of products) {
    productStmt.run(
      item.name,
      item.slug,
      item.description,
      item.price,
      item.brand,
      item.shipping,
      item.categoryId,
      item.featured,
      1
    )
  }

  // Create test user
  const hashedPassword = await bcrypt.hash('testpassword123', 10)
  const userStmt = sqlite.prepare(
    "INSERT INTO users (username, email, password, is_active, date_joined, updatedAt) VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))"
  )
  userStmt.run('testuser', 'test@example.com', hashedPassword, 1)

  console.log('Seed data created successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => {
    sqlite.close()
  })
