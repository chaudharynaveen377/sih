import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/context/AuthContext'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Smart Health Surveillance System',
  description: 'AI-powered health surveillance and early warning system for water-borne diseases',
  keywords: 'health surveillance, outbreak prediction, water quality, public health, AI, ML',
  authors: [{ name: 'Smart Health Team' }],
  robots: 'index, follow',
  openGraph: {
    title: 'Smart Health Surveillance System',
    description: 'AI-powered health surveillance and early warning system for water-borne diseases',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Smart Health Surveillance System',
    description: 'AI-powered health surveillance and early warning system for water-borne diseases',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-gray-50`}>
        <AuthProvider>
          <Navbar />
          <main className="min-h-full">
            {children}
          </main>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#22c55e',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  )
}
