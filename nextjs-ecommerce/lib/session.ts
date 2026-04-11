import { getIronSession, type IronSession } from 'iron-session'
import { cookies } from 'next/headers'

export const sessionOptions = {
  password: process.env.SESSION_SECRET || 'complex_password_at_least_32_characters_long',
  cookieName: 'ecommerce-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
  },
}

type SessionData = {
  user?: { id: number; username: string }
  cart: {
    items: string[]
    price: number
    count: number
  }
}

export async function getSession() {
  const session = await getIronSession<SessionData>(cookies(), sessionOptions)
  if (!session.cart) {
    session.cart = { items: [], price: 0, count: 0 }
  }
  return session
}

export function withSession(cookies: any) {
  return getIronSession<SessionData>(cookies, sessionOptions)
}
