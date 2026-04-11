import { NextRequest, NextResponse } from "next/server";
import { addToCart } from "@/lib/cart";
import { getProductBySlug } from "@/lib/db";

interface CartRouteParams {
  params: Promise<{ slug: string }>;
}

export async function POST(request: NextRequest, { params }: CartRouteParams) {
  try {
    const { slug } = await params;
    const product = getProductBySlug(slug);

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    const result = await addToCart(slug, product.price);

    // Redirect back to product page
    return NextResponse.redirect(
      new URL(`/${slug}`, process.env.NEXTAUTH_URL || "http://localhost:3000"),
      { status: 302 }
    );
  } catch {
    return NextResponse.json(
      { message: "An error occurred" },
      { status: 500 }
    );
  }
}
