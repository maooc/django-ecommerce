import { NextRequest, NextResponse } from "next/server";
import { login, createSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    if (!username || !password) {
      return NextResponse.json(
        { message: "Username and password are required" },
        { status: 400 }
      );
    }

    const user = await login(username, password);

    if (!user) {
      return NextResponse.json(
        { message: "Invalid username or password" },
        { status: 401 }
      );
    }

    await createSession(user);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { message: "An error occurred" },
      { status: 500 }
    );
  }
}
