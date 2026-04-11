"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface User {
  id: number;
  username: string;
  email: string;
}

interface Cart {
  items: string[];
  price: number;
  count: number;
}

export default function Navbar() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<Cart>({ items: [], price: 0, count: 0 });
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchUser();
    fetchCart();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      setCategories(data.categories || []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setUser(data.user || null);
    } catch (error) {
      console.error("Failed to fetch user:", error);
    }
  };

  const fetchCart = async () => {
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();
      setCart(data.cart || { items: [], price: 0, count: 0 });
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  const handleSignout = async () => {
    try {
      await fetch("/api/auth/signout", { method: "POST" });
      setUser(null);
      window.location.href = "/";
    } catch (error) {
      console.error("Failed to sign out:", error);
    }
  };

  return (
    <nav className="bg-gray-800 text-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-xl font-bold">
            Ecommerce Shop
          </Link>

          <div className="hidden md:flex items-center space-x-4">
            <Link href="/" className="hover:text-gray-300">
              Home
            </Link>
            <a
              href="https://github.com/hereshem/django-ecommerce"
              className="hover:text-gray-300"
              target="_blank"
              rel="noopener noreferrer"
            >
              About
            </a>
            <Link href="/api/products" className="hover:text-gray-300">
              APIs
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <form onSubmit={handleSearch} className="flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                className="px-3 py-1 rounded-l text-gray-900 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-blue-600 px-4 py-1 rounded-r hover:bg-blue-700"
              >
                Search
              </button>
            </form>

            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="hover:text-gray-300"
              >
                My Account
              </button>
              {showDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 text-gray-800">
                  {user ? (
                    <button
                      onClick={handleSignout}
                      className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                    >
                      Sign Out
                    </button>
                  ) : (
                    <>
                      <Link
                        href="/signin"
                        className="block px-4 py-2 hover:bg-gray-100"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/signup"
                        className="block px-4 py-2 hover:bg-gray-100"
                      >
                        Sign Up
                      </Link>
                    </>
                  )}
                  <hr />
                  <Link
                    href="/checkout"
                    className="block px-4 py-2 hover:bg-gray-100"
                  >
                    Checkout
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/mycart"
              className="bg-green-600 px-4 py-1 rounded hover:bg-green-700 flex items-center"
            >
              🛒 {cart.count} Item{cart.count !== 1 ? "s" : ""}
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-gray-700 py-2">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-4 overflow-x-auto">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="whitespace-nowrap hover:text-gray-300"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
