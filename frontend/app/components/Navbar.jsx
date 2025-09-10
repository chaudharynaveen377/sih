'use client'

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Shield, Menu, X, UserCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

const baseLinks = [
  { href: '/citizen', label: 'Home' },
  { href: '/citizen/reports', label: 'Reports' },
  { href: '/citizen/alerts', label: 'Alerts' },
  { href: '/citizen/education', label: 'Education' },
]


export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const { user, isAuthenticated, logout, getUserDisplayName } = useAuth()
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef(null)

  useEffect(() => { setOpen(false); setProfileOpen(false) }, [pathname])

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    if (profileOpen) {
      document.addEventListener('mousedown', handleClick)
    } else {
      document.removeEventListener('mousedown', handleClick)
    }
    return () => document.removeEventListener('mousedown', handleClick)
  }, [profileOpen])

  const isActive = (href) => pathname?.startsWith(href)

  return (
    <header className="sticky top-0 z-50 backdrop-blur supports-[backdrop-filter]:bg-white/60 bg-white/90 border-b border-gray-200">
      <nav className="container-modern h-16 flex items-center justify-between">
        <Link href="/citizen" className="flex items-center group">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-md">
            <Shield className="h-5 w-5" />
          </span>
          <span className="ml-3 text-lg font-bold tracking-tight text-gray-900 group-hover:text-primary-700 transition-colors">
            Smart Health
          </span>
        </Link>

        <div className="hidden md:flex items-center space-x-1">
          {(isAuthenticated() ? baseLinks : [...baseLinks, { href: '/citizen/profile', label: 'Profile' }]).map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive(l.href)
                  ? 'text-primary-700 bg-primary-50'
                  : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {l.label}
            </Link>
          ))}
          {!isAuthenticated() ? (
            <Link href="/auth" className="ml-2 inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 shadow">
              Sign in
            </Link>
          ) : (
            <div className="ml-2 relative" ref={profileRef}>
              <button
                className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 focus:outline-none"
                onClick={() => setProfileOpen((v) => !v)}
                aria-label="Profile menu"
                type="button"
              >
                <UserCircle className="h-6 w-6 mr-2 text-primary-600" />
                <span className="hidden sm:inline">{getUserDisplayName()}</span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white rounded-lg shadow-lg border border-gray-100 z-50 animate-fade-in-up">
                  <Link href="/citizen/profile" className="block px-4 py-2 text-gray-700 hover:bg-primary-50 rounded-t-lg">My Profile</Link>
                  <button
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-danger-50 rounded-b-lg"
                    onClick={() => { logout(); setProfileOpen(false); }}
                  >Logout</button>
                </div>
              )}
            </div>
          )}
        </div>

        <button className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-md text-gray-700 hover:bg-gray-100" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden border-t border-gray-200 bg-white/95 backdrop-blur">
          <div className="container-modern py-2 flex flex-col">
            {(isAuthenticated() ? baseLinks : [...baseLinks, { href: '/citizen/profile', label: 'Profile' }]).map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(l.href)
                    ? 'text-primary-700 bg-primary-50'
                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {l.label}
              </Link>
            ))}
            {!isAuthenticated() ? (
              <Link href="/auth" className="mt-1 inline-flex items-center justify-center px-3 py-2 rounded-md text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-700">
                Sign in
              </Link>
            ) : (
              <div className="mt-1 flex flex-col gap-1">
                <Link href="/citizen/profile" className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-primary-50">
                  <UserCircle className="h-5 w-5 mr-2 text-primary-600" />
                  My Profile
                </Link>
                <button
                  className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold text-gray-700 bg-danger-50 hover:bg-danger-100"
                  onClick={() => { logout(); setOpen(false); }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}


