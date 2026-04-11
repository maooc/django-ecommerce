import { cookies } from 'next/headers'

export interface CartData {
  items: string[]
  price: number
  count: number
}

const CART_COOKIE_NAME = 'cart_data'

export async function getCart(): Promise<CartData> {
  const cookieStore = await cookies()
  const cartData = cookieStore.get(CART_COOKIE_NAME)?.value
  
  if (!cartData) {
    return { items: [], price: 0, count: 0 }
  }
  
  try {
    return JSON.parse(cartData) as CartData
  } catch {
    return { items: [], price: 0, count: 0 }
  }
}

export async function addToCart(productSlug: string, price: number): Promise<{ success: boolean; message: string }> {
  const cookieStore = await cookies()
  const cart = await getCart()
  
  // Check if already in cart
  if (cart.items.includes(productSlug)) {
    return { success: false, message: 'Already added to cart' }
  }
  
  // Add to cart
  cart.items.push(productSlug)
  cart.price += price
  cart.count += 1
  
  cookieStore.set(CART_COOKIE_NAME, JSON.stringify(cart), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  })
  
  return { success: true, message: 'Added successfully' }
}

export async function clearCart(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(CART_COOKIE_NAME, JSON.stringify({ items: [], price: 0, count: 0 }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0,
    path: '/',
  })
}
