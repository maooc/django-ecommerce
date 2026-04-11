import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import Message from "@/components/Message";

export default async function Home() {
  const products = await prisma.product.findMany({
    where: { active: true },
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 12,
  });

  const categories = await prisma.category.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Message />
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <h2 className="text-xl font-bold mb-4">Categories</h2>
            <div className="bg-white rounded-lg shadow p-4">
              {categories.map((category) => (
                <a
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="block py-2 px-4 hover:bg-gray-100 rounded"
                >
                  {category.name}
                </a>
              ))}
            </div>
          </aside>

          <div className="lg:col-span-3">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 mb-8 text-white">
              <h1 className="text-3xl font-bold mb-2">Welcome to Ecommerce Shop</h1>
              <p className="text-lg opacity-90">
                Discover amazing products at great prices
              </p>
            </div>

            <h2 className="text-2xl font-bold mb-6">Featured Products</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
