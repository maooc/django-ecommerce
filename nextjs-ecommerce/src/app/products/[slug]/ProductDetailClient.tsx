"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Product {
  id: number;
  name: string;
  slug: string;
  image: string | null;
  price: number;
  description: string | null;
  brand: string | null;
  shipping: string | null;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  reviews: {
    id: number;
    rate: number;
    review: string | null;
    createdAt: Date;
    user: {
      id: number;
      username: string;
    };
  }[];
}

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface ProductDetailClientProps {
  product: Product;
  categories: Category[];
}

export default function ProductDetailClient({
  product,
  categories,
}: ProductDetailClientProps) {
  const [user, setUser] = useState<{ id: number; username: string } | null>(
    null
  );
  const [rate, setRate] = useState(10);
  const [review, setReview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setUser(data.user || null);
    } catch (error) {
      console.error("Failed to fetch user:", error);
    }
  };

  const addToCart = async () => {
    try {
      const res = await fetch(`/api/cart/${product.slug}`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        window.location.reload();
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error("Failed to add to cart:", error);
      alert("Failed to add to cart");
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please sign in to submit a review");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rate: Number(rate),
          review,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        window.location.reload();
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error("Failed to submit review:", error);
      alert("Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimeAgo = (dateInput: Date | string) => {
    const date = new Date(dateInput);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffMins > 0) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
    return "just now";
  };

  return (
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
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6">
            <div>
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-96 object-cover rounded-lg"
                />
              ) : (
                <div className="w-full h-96 bg-gray-200 flex items-center justify-center rounded-lg">
                  No Image
                </div>
              )}
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-800 capitalize mb-4">
                {product.name}
              </h1>
              <p className="text-gray-600 mb-4">{product.description}</p>

              <div className="border-t pt-4 mb-4">
                <h3 className="font-semibold mb-2">Product Details</h3>
                <ul className="text-gray-600 space-y-1">
                  <li>Brand: {product.brand || "N/A"}</li>
                  <li>Shipping: {product.shipping || "N/A"}</li>
                  <li>
                    Category:{" "}
                    <Link
                      href={`/categories/${product.category.slug}`}
                      className="text-blue-600 hover:underline"
                    >
                      {product.category.name}
                    </Link>
                  </li>
                </ul>
              </div>

              <p className="text-3xl font-bold text-gray-900 mb-6">
                ${Number(product.price).toFixed(2)}
              </p>

              <button
                onClick={addToCart}
                className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-4">Reviews</h2>
          {product.reviews.length === 0 ? (
            <p className="text-gray-500">No reviews yet.</p>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((r) => (
                <div key={r.id} className="bg-white rounded-lg shadow p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">
                      {r.rate} star{r.rate !== 1 ? "s" : ""}
                    </span>
                    <span className="text-sm text-gray-500">
                      By: {r.user.username}
                    </span>
                  </div>
                  <p className="text-gray-700">{r.review}</p>
                  <p className="text-sm text-gray-400 mt-2">
                    {formatTimeAgo(r.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-bold mb-4">Write a Review</h3>
            {user ? (
              <form onSubmit={submitReview}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Rating</label>
                  <select
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-full border rounded-lg px-4 py-2"
                  >
                    {[...Array(10)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Review</label>
                  <textarea
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    className="w-full border rounded-lg px-4 py-2 h-32"
                    placeholder="Write your review..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            ) : (
              <p className="text-gray-600">
                Please{" "}
                <Link href="/signin" className="text-blue-600 hover:underline">
                  sign in
                </Link>{" "}
                to write a review.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
