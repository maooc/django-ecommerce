import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { productId, rate, review } = body;

    if (!productId || !rate) {
      return NextResponse.json(
        { error: "Product ID and rate are required" },
        { status: 400 }
      );
    }

    if (rate < 1 || rate > 10) {
      return NextResponse.json(
        { error: "Rate must be between 1 and 10" },
        { status: 400 }
      );
    }

    const newReview = await prisma.review.create({
      data: {
        productId,
        userId: session.user.id,
        rate,
        review: review || "",
        active: true,
      },
      include: {
        user: {
          select: { id: true, username: true },
        },
      },
    });

    return NextResponse.json({
      review: newReview,
      message: "Review saved",
    });
  } catch (error) {
    console.error("Create review error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
