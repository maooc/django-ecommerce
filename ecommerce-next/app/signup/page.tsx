import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import SignupForm from "@/components/SignupForm";

export default async function SignupPage() {
  const session = await getSession();

  if (session) {
    redirect("/");
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-2xl font-bold text-center mb-6">
          Sign Up to Ecommerce Shop
        </h1>
        <SignupForm />
      </div>
    </div>
  );
}
