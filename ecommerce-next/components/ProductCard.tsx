import Link from "next/link";
import { Product } from "@/lib/db";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <Link href={`/${product.slug}`}>
        <div className="h-48 bg-gray-200 flex items-center justify-center">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-gray-400 text-4xl">📷</div>
          )}
        </div>
      </Link>
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-2">
          <Link href={`/${product.slug}`} className="hover:text-blue-600 transition">
            {product.name}
          </Link>
        </h3>
        <p className="text-xl font-bold text-green-600 mb-2">
          ${product.price.toFixed(2)}
        </p>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {product.description}
        </p>
        <form action={`/api/cart/${product.slug}`} method="POST">
          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-md transition"
          >
            Add to Cart
          </button>
        </form>
      </div>
    </div>
  );
}
