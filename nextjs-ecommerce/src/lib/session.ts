import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export interface SessionData {
  user?: {
    id: number;
    username: string;
    email: string;
  };
  cart?: {
    items: string[];
    price: number;
    count: number;
  };
}

export const sessionOptions = {
  password: process.env.SESSION_SECRET || "complex_password_at_least_32_characters_long",
  cookieName: "ecommerce_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session.user) return null;
  
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, username: true, email: true },
  });
  
  return user;
}

export async function getCart() {
  const session = await getSession();
  return session.cart || { items: [], price: 0, count: 0 };
}

export async function clearCart() {
  const session = await getSession();
  session.cart = { items: [], price: 0, count: 0 };
  await session.save();
}
