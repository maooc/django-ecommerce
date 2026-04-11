import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import slugify from "slugify";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10);

  const user1 = await prisma.user.upsert({
    where: { username: "testuser" },
    update: {},
    create: {
      username: "testuser",
      email: "test@example.com",
      password: hashedPassword,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      email: "admin@example.com",
      password: hashedPassword,
    },
  });

  const electronics = await prisma.category.upsert({
    where: { slug: "electronics" },
    update: {},
    create: {
      name: "Electronics",
      slug: "electronics",
      description: "Electronic devices and gadgets",
      featured: true,
      active: true,
    },
  });

  const clothing = await prisma.category.upsert({
    where: { slug: "clothing" },
    update: {},
    create: {
      name: "Clothing",
      slug: "clothing",
      description: "Fashion and apparel",
      featured: true,
      active: true,
    },
  });

  const books = await prisma.category.upsert({
    where: { slug: "books" },
    update: {},
    create: {
      name: "Books",
      slug: "books",
      description: "Books and publications",
      featured: false,
      active: true,
    },
  });

  const homeGarden = await prisma.category.upsert({
    where: { slug: "home-garden" },
    update: {},
    create: {
      name: "Home & Garden",
      slug: "home-garden",
      description: "Home decor and garden supplies",
      featured: true,
      active: true,
    },
  });

  const products = [
    {
      name: "Smartphone Pro Max",
      slug: slugify("Smartphone Pro Max", { lower: true }),
      description: "Latest smartphone with advanced features and stunning display",
      price: 999.99,
      brand: "TechBrand",
      shipping: "Free shipping",
      categoryId: electronics.id,
      featured: true,
      active: true,
    },
    {
      name: "Wireless Headphones",
      slug: slugify("Wireless Headphones", { lower: true }),
      description: "Premium wireless headphones with noise cancellation",
      price: 299.99,
      brand: "AudioTech",
      shipping: "Free shipping",
      categoryId: electronics.id,
      featured: true,
      active: true,
    },
    {
      name: "Laptop Ultra",
      slug: slugify("Laptop Ultra", { lower: true }),
      description: "Powerful laptop for professionals and creators",
      price: 1499.99,
      brand: "CompTech",
      shipping: "Free shipping",
      categoryId: electronics.id,
      featured: true,
      active: true,
    },
    {
      name: "Smart Watch",
      slug: slugify("Smart Watch", { lower: true }),
      description: "Feature-rich smartwatch with health monitoring",
      price: 399.99,
      brand: "TechBrand",
      shipping: "Free shipping",
      categoryId: electronics.id,
      featured: false,
      active: true,
    },
    {
      name: "Cotton T-Shirt",
      slug: slugify("Cotton T-Shirt", { lower: true }),
      description: "Comfortable 100% cotton t-shirt",
      price: 29.99,
      brand: "FashionCo",
      shipping: "Standard shipping",
      categoryId: clothing.id,
      featured: true,
      active: true,
    },
    {
      name: "Denim Jeans",
      slug: slugify("Denim Jeans", { lower: true }),
      description: "Classic fit denim jeans",
      price: 59.99,
      brand: "DenimBrand",
      shipping: "Standard shipping",
      categoryId: clothing.id,
      featured: false,
      active: true,
    },
    {
      name: "Winter Jacket",
      slug: slugify("Winter Jacket", { lower: true }),
      description: "Warm and stylish winter jacket",
      price: 149.99,
      brand: "FashionCo",
      shipping: "Free shipping",
      categoryId: clothing.id,
      featured: true,
      active: true,
    },
    {
      name: "Programming Guide",
      slug: slugify("Programming Guide", { lower: true }),
      description: "Comprehensive guide to modern programming",
      price: 49.99,
      brand: "TechBooks",
      shipping: "Standard shipping",
      categoryId: books.id,
      featured: false,
      active: true,
    },
    {
      name: "Garden Tool Set",
      slug: slugify("Garden Tool Set", { lower: true }),
      description: "Complete set of essential garden tools",
      price: 79.99,
      brand: "GardenPro",
      shipping: "Free shipping",
      categoryId: homeGarden.id,
      featured: true,
      active: true,
    },
    {
      name: "Indoor Plant Pot",
      slug: slugify("Indoor Plant Pot", { lower: true }),
      description: "Modern ceramic plant pot for indoor use",
      price: 24.99,
      brand: "HomeStyle",
      shipping: "Standard shipping",
      categoryId: homeGarden.id,
      featured: false,
      active: true,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: product,
    });
  }

  const smartphone = await prisma.product.findUnique({
    where: { slug: "smartphone-pro-max" },
  });
  const headphones = await prisma.product.findUnique({
    where: { slug: "wireless-headphones" },
  });

  if (smartphone) {
    await prisma.review.createMany({
      data: [
        {
          productId: smartphone.id,
          userId: user1.id,
          rate: 9,
          review: "Excellent phone with great camera quality!",
          active: true,
        },
        {
          productId: smartphone.id,
          userId: user2.id,
          rate: 8,
          review: "Good phone but battery life could be better.",
          active: true,
        },
      ],
    });
  }

  if (headphones) {
    await prisma.review.createMany({
      data: [
        {
          productId: headphones.id,
          userId: user1.id,
          rate: 10,
          review: "Best headphones I've ever owned!",
          active: true,
        },
      ],
    });
  }

  console.log("Seed data created successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
