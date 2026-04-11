'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useApp } from './Provider'

export default function Navigation() {
  const { user, cart, logout } = useApp()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()
  const pathname = usePathname()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
      setSearchQuery('')
    }
  }

  return (
    <nav className="navbar">
      <div className="container">
        <Link href="/" className="navbar-brand">Ecommerce Shop</Link>
        
        <div className="nav-links">
          <Link href="/" className={pathname === '/' ? 'active' : ''}>Home</Link>
          <a href="https://github.com/hereshem/django-ecommerce" target="_blank" rel="noopener noreferrer">About</a>
          <Link href="/api/products">APIs</Link>
          
          <div className="dropdown">
            <button 
              className="dropdown-toggle" 
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              My Account ▾
            </button>
            {dropdownOpen && (
              <div className="dropdown-menu">
                {user ? (
                  <button 
                    className="dropdown-item" 
                    onClick={() => { logout(); setDropdownOpen(false); }}
                  >
                    Sign Out
                  </button>
                ) : (
                  <>
                    <Link 
                      href="/signin" 
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link 
                      href="/signup" 
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Signup
                    </Link>
                  </>
                )}
                <div className="dropdown-divider"></div>
                <Link 
                  href="/checkout" 
                  className="dropdown-item"
                  onClick={() => setDropdownOpen(false)}
                >
                  Checkout
                </Link>
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleSearch} className="search-form">
          <input
            type="search"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>

        <Link href="/cart" className="btn btn-success cart-badge">
          🛒 {cart.count} Item{cart.count !== 1 ? 's' : ''}
        </Link>
      </div>
    </nav>
  )
}
