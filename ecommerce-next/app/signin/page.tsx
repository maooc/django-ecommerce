import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import SigninForm from "@/components/SigninForm";

export default async function SigninPage() {
  const session = await getSession();

  if (session) {
    redirect("/");
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-2xl font-bold text-center mb-6">
          Login to Ecommerce Shop
        </h1>
        <SigninForm />
      </div>
    </div>
  );
}
