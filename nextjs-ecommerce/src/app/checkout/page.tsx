import { redirect } from "next/navigation";
import { clearCart } from "@/lib/session";
import Navbar from "@/components/Navbar";

export default async function CheckoutPage() {
  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-8 text-center max-w-md mx-auto">
          <h1 className="text-2xl font-bold mb-4">Checkout</h1>
          <p className="text-gray-600 mb-6">
            Thank you for your purchase! Your order has been placed successfully.
          </p>
          <form action={async () => {
            "use server";
            await clearCart();
            redirect("/");
          }}>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Continue Shopping
            </button>
          </form>
        </div>
      </main>
    </>
  );
}
