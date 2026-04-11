import { getProducts } from "@/lib/db";
import Sidebar from "@/components/Sidebar";
import ProductCard from "@/components/ProductCard";

export default async function Home() {
  const products = await getProducts();

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <Sidebar />

      <div className="flex-1">
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg p-8 mb-8">
          <h1 className="text-4xl font-bold mb-4">Welcome to Ecommerce Shop</h1>
          <p className="text-lg opacity-90">
            Discover amazing products at great prices
          </p>
        </div>

        <h2 className="text-2xl font-bold mb-6">Featured Products</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
