import { NextRequest, NextResponse } from "next/server";
import { createReview } from "@/lib/db";
import { getSession } from "@/lib/auth";

interface ReviewRouteParams {
  params: Promise<{ productId: string }>;
}

export async function POST(request: NextRequest, { params }: ReviewRouteParams) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "You must be logged in to leave a review" },
        { status: 401 }
      );
    }

    const { productId } = await params;
    const formData = await request.formData();
    const rate = parseInt(formData.get("rate") as string) || 10;
    const reviewText = (formData.get("review") as string) || "";

    await createReview(parseInt(productId), session.id, rate, reviewText);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { message: "An error occurred" },
      { status: 500 }
    );
  }
}
