import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import Message from "@/components/Message";

interface PageProps {
  searchParams: { q?: string };
}

export default async function SearchPage({ searchParams }: PageProps) {
  const query = searchParams.q || "";

  const products = await prisma.product.findMany({
    where: {
      active: true,
      OR: [
        { name: { contains: query } },
        { description: { contains: query } },
      ],
    },
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: { createdAt: "desc" },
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
            <h1 className="text-2xl font-bold mb-6">
              Search Results for &ldquo;{query}&rdquo;
            </h1>
            
            {products.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <p className="text-gray-500">No products found.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
