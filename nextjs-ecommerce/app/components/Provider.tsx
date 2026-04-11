'use client'

import { createContext, useContext, useEffect, useState, useCallback } from 'react'

type User = {
  id: number
  username: string
} | null

type Cart = {
  items: string[]
  price: number
  count: number
}

type AppContextType = {
  user: User
  cart: Cart
  message: { type: string; text: string } | null
  setMessage: (msg: { type: string; text: string } | null) => void
  refreshSession: () => Promise<void>
  addToCart: (slug: string) => Promise<void>
  login: (username: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export default function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null)
  const [cart, setCart] = useState<Cart>({ items: [], price: 0, count: 0 })
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null)

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch('/api/user')
      const data = await res.json()
      setUser(data.user)
      setCart(data.cart)
    } catch (error) {
      console.error('Failed to refresh session:', error)
    }
  }, [])

  const addToCart = async (slug: string) => {
    try {
      const res = await fetch('/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug })
      })
      const data = await res.json()
      if (res.ok) {
        setCart(data.cart)
        setMessage({ type: 'success', text: data.message })
      } else {
        setMessage({ type: 'error', text: data.message })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to add to cart' })
    }
    setTimeout(() => setMessage(null), 3000)
  }

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      const data = await res.json()
      if (res.ok) {
        await refreshSession()
        setMessage({ type: 'success', text: data.message })
        setTimeout(() => setMessage(null), 3000)
        return true
      } else {
        setMessage({ type: 'error', text: data.message })
        setTimeout(() => setMessage(null), 3000)
        return false
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Login failed' })
      setTimeout(() => setMessage(null), 3000)
      return false
    }
  }

  const logout = async () => {
    await fetch('/api/auth/signout', { method: 'POST' })
    await refreshSession()
    setMessage({ type: 'success', text: 'Logged out successfully' })
    setTimeout(() => setMessage(null), 3000)
  }

  useEffect(() => {
    refreshSession()
  }, [refreshSession])

  return (
    <AppContext.Provider value={{ user, cart, message, setMessage, refreshSession, addToCart, login, logout }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}
