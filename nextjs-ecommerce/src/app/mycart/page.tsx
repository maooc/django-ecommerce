import { prisma } from "@/lib/prisma";
import { getCart } from "@/lib/session";
import Navbar from "@/components/Navbar";
import Message from "@/components/Message";
import Link from "next/link";

export default async function CartPage() {
  const cart = await getCart();

  const products = await prisma.product.findMany({
    where: {
      slug: { in: cart.items },
      active: true,
    },
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
    },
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
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="block py-2 px-4 hover:bg-gray-100 rounded"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </aside>

          <div className="lg:col-span-3">
            <h1 className="text-2xl font-bold mb-6">My Cart</h1>
            
            {products.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <p className="text-gray-500 mb-4">Your cart is empty.</p>
                <Link
                  href="/"
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                >
                  Continue Shopping
                </Link>
              </div>
            ) : (
              <div>
                <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-gray-700">Product</th>
                        <th className="px-6 py-3 text-right text-gray-700">Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {products.map((product) => (
                        <tr key={product.id}>
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              {product.image && (
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="w-16 h-16 object-cover rounded mr-4"
                                />
                              )}
                              <div>
                                <Link
                                  href={`/products/${product.slug}`}
                                  className="font-medium text-gray-900 hover:text-blue-600 capitalize"
                                >
                                  {product.name}
                                </Link>
                                <p className="text-sm text-gray-500">
                                  {product.category.name}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right font-medium">
                            ${Number(product.price).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td className="px-6 py-4 font-bold text-right">
                          Total ({cart.count} item{cart.count !== 1 ? "s" : ""}):
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-xl">
                          ${cart.price.toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="flex justify-end">
                  <Link
                    href="/checkout"
                    className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 text-lg"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
