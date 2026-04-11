import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const session = await getSession();
    const product = await prisma.product.findUnique({
      where: { slug: params.slug, active: true },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const cart = session.cart || { items: [], price: 0, count: 0 };

    if (cart.items.includes(params.slug)) {
      return NextResponse.json(
        { error: "Already added to cart" },
        { status: 400 }
      );
    }

    cart.items.push(params.slug);
    cart.price += Number(product.price);
    cart.count += 1;
    session.cart = cart;
    await session.save();

    return NextResponse.json({
      message: "Added successfully",
      cart,
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
