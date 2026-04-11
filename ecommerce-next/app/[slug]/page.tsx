import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import Sidebar from "@/components/Sidebar";
import ReviewForm from "@/components/ReviewForm";
import Link from "next/link";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  const session = await getSession();
  const cart = await getCart();

  if (!product) {
    notFound();
  }

  const reviews = product.reviews || [];

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <Sidebar />

      <div className="flex-1">
        {/* Product Details */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Product Image */}
            <div className="h-80 bg-gray-200 rounded-lg flex items-center justify-center">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <div className="text-gray-400 text-6xl">📷</div>
              )}
            </div>

            {/* Product Info */}
            <div>
              <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
              <p className="text-gray-600 mb-4">{product.description}</p>
              <p className="text-3xl font-bold text-green-600 mb-4">
                ${product.price.toFixed(2)}
              </p>

              {product.brand && (
                <p className="text-gray-500 mb-2">
                  <span className="font-semibold">Brand:</span> {product.brand}
                </p>
              )}

              {product.shipping && (
                <p className="text-gray-500 mb-4">
                  <span className="font-semibold">Shipping:</span>{" "}
                  {product.shipping}
                </p>
              )}

              {product.category && (
                <p className="text-gray-500 mb-4">
                  <span className="font-semibold">Category:</span>{" "}
                  <Link
                    href={`/categories/${product.category.slug}`}
                    className="text-blue-600 hover:underline"
                  >
                    {product.category.name}
                  </Link>
                </p>
              )}

              <form action={`/api/cart/${product.slug}`} method="POST">
                <button
                  type="submit"
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-md transition"
                >
                  Add to Cart
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold mb-6">
            Reviews ({reviews.length})
          </h2>

          {/* Review Form */}
          {session ? (
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4">Write a Review</h3>
              <ReviewForm productId={product.id} />
            </div>
          ) : (
            <div className="mb-8 p-4 bg-gray-50 rounded">
              <p className="text-gray-600">
                Please{" "}
                <Link href="/signin" className="text-blue-600 hover:underline">
                  sign in
                </Link>{" "}
                to leave a review.
              </p>
            </div>
          )}

          {/* Reviews List */}
          <div className="space-y-4">
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <div
                  key={review.id}
                  className="border-b border-gray-200 pb-4 last:border-0"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">
                      {review.user?.username || "Anonymous"}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(review.created).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center mb-2">
                    <span className="text-yellow-500">
                      {"★".repeat(Math.floor(review.rate / 2))}
                      {"☆".repeat(5 - Math.floor(review.rate / 2))}
                    </span>
                    <span className="ml-2 text-sm text-gray-600">
                      {review.rate}/10
                    </span>
                  </div>
                  {review.review && (
                    <p className="text-gray-700">{review.review}</p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-gray-500">No reviews yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
