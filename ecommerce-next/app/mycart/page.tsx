import { getCart } from "@/lib/cart";
import { getProductsBySlugs } from "@/lib/db";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";

export default async function MyCartPage() {
  const cart = await getCart();
  const products = await getProductsBySlugs(cart.items);

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <Sidebar />

      <div className="flex-1">
        <h1 className="text-3xl font-bold mb-6">My Cart</h1>

        {products.length > 0 ? (
          <div className="space-y-6">
            {/* Cart Items */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="space-y-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-4 border-b border-gray-200 pb-4 last:border-0"
                  >
                    <div className="w-20 h-20 bg-gray-200 rounded flex items-center justify-center flex-shrink-0">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover rounded"
                        />
                      ) : (
                        <span className="text-2xl">📷</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <Link
                        href={`/${product.slug}`}
                        className="font-semibold hover:text-blue-600 transition"
                      >
                        {product.name}
                      </Link>
                      <p className="text-green-600 font-bold">
                        ${product.price.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cart Summary */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-semibold">Total:</span>
                <span className="text-2xl font-bold text-green-600">
                  ${cart.price.toFixed(2)}
                </span>
              </div>
              <div className="flex gap-4">
                <Link
                  href="/checkout"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white text-center py-3 rounded-md transition"
                >
                  Proceed to Checkout
                </Link>
                <Link
                  href="/"
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 text-center py-3 rounded-md transition"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500 mb-4">Your cart is empty</p>
            <Link
              href="/"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md transition"
            >
              Start Shopping
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
