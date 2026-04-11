import { redirect } from "next/navigation";
import { clearCart, getCart } from "@/lib/cart";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";

export default async function CheckoutPage() {
  const cart = await getCart();

  if (cart.count === 0) {
    redirect("/mycart");
  }

  // Clear cart after checkout
  await clearCart();

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <Sidebar />

      <div className="flex-1">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-3xl font-bold mb-4">Order Placed Successfully!</h1>
          <p className="text-gray-600 mb-6">
            Thank you for your purchase. Your order has been received and is being processed.
          </p>
          <Link
            href="/"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-md transition"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
