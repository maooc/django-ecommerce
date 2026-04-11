import { searchProducts } from "@/lib/db";
import Sidebar from "@/components/Sidebar";
import ProductCard from "@/components/ProductCard";
import SearchForm from "@/components/SearchForm";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = q || "";
  const products = query ? await searchProducts(query) : [];

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <Sidebar />

      <div className="flex-1">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-4">Search Products</h1>
          <SearchForm initialQuery={query} />
        </div>

        {query && (
          <div className="mb-4">
            <p className="text-gray-600">
              {products.length} result{products.length !== 1 ? "s" : ""} for &quot;{query}&quot;
            </p>
          </div>
        )}

        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : query ? (
          <p className="text-gray-500">
            No products found matching your search.
          </p>
        ) : null}
      </div>
    </div>
  );
}
