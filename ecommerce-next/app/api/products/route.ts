import { NextRequest, NextResponse } from "next/server";
import { searchProducts, getProducts } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";

    const products = query ? await searchProducts(query) : await getProducts();

    // Return simplified product data for API
    const simplifiedProducts = products.map((p) => ({
      category: p.category?.name,
      slug: p.slug,
      name: p.name,
      image: p.image,
      description: p.description,
    }));

    return NextResponse.json(simplifiedProducts);
  } catch {
    return NextResponse.json(
      { message: "An error occurred" },
      { status: 500 }
    );
  }
}
