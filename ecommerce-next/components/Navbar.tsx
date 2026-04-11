import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import SearchForm from "./SearchForm";

export default async function Navbar() {
  const session = await getSession();
  const cart = await getCart();

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between py-4 gap-4">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold">
            Ecommerce Shop
          </Link>

          {/* Search */}
          <div className="flex-1 max-w-md w-full">
            <SearchForm />
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-6">
            <Link href="/mycart" className="flex items-center gap-2 hover:text-blue-200 transition">
              <span>🛒</span>
              <span>
                Cart ({cart.count}) ${cart.price.toFixed(2)}
              </span>
            </Link>

            {session ? (
              <div className="flex items-center gap-4">
                <span className="text-blue-200">Hello, {session.username}</span>
                <form action="/api/logout" method="POST">
                  <button
                    type="submit"
                    className="text-white hover:text-blue-200 transition"
                  >
                    Logout
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link href="/signin" className="hover:text-blue-200 transition">
                  Sign In
                </Link>
                <Link href="/signup" className="hover:text-blue-200 transition">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
