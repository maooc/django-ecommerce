import './globals.css'
import type { Metadata } from 'next'
import Navigation from './components/Navigation'
import AppProvider from './components/Provider'

export const metadata: Metadata = {
  title: 'Ecommerce Shop',
  description: 'Modern Ecommerce Shop built with Next.js',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          <Navigation />
          {children}
          <footer className="footer">
            <div className="container">
              <p>Copyright &copy; Ecommerce Shop 2024</p>
            </div>
          </footer>
        </AppProvider>
      </body>
    </html>
  )
}
