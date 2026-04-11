import { getCategories } from "@/lib/db";
import Link from "next/link";

export default async function Sidebar() {
  const categories = await getCategories();

  return (
    <aside className="w-full lg:w-64 flex-shrink-0">
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="text-lg font-bold mb-4">Categories</h3>
        <ul className="space-y-2">
          <li>
            <Link
              href="/"
              className="block py-2 px-3 rounded hover:bg-gray-100 transition"
            >
              All Products
            </Link>
          </li>
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/categories/${category.slug}`}
                className="block py-2 px-3 rounded hover:bg-gray-100 transition"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
