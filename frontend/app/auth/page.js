'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { Shield, UserPlus, LogIn, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AuthPage() {
  const { isAuthenticated, user, login, register: registerUser } = useAuth()
  const router = useRouter()
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [apiConnected, setApiConnected] = useState(null) // null | true | false

  useEffect(() => {
    if (isAuthenticated()) {
      if (user?.role === 'citizen') router.replace('/citizen')
      else router.replace('/dashboard')
    }
  }, [isAuthenticated, user, router])

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset
  } = useForm()

  // Check backend API connection on mount
  useEffect(() => {
    async function checkApi() {
      try {
        const url = `${process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || ''}/auth/login`;
        const res = await fetch(url, { method: 'OPTIONS', mode: 'cors' })
        setApiConnected(res.ok)
      } catch (e) {
        setApiConnected(false)
      }
    }
    checkApi()
  }, [])

  // Redirect if already authenticated (JWT in localStorage)
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (token) {
      // Optionally, validate token with backend here
      // For now, just redirect to /citizen/home
      // You can add token validation logic if needed
      // (Or handle invalid/expired token on protected pages)
      // Remove token if expired/invalid
    }
  }, [])

  const password = watch('password', '')

  const onLogin = async (data) => {
    try {
      setLoading(true)
      const res = await login(data.email, data.password)
      if (res.success) {
        toast.success('Welcome back!')
        const selectedRole = data.loginRole
        if (selectedRole && res.user?.role && selectedRole !== res.user.role) {
          toast.error(`Role mismatch. Your account role is ${res.user.role}.`)
          return
        }
        if (res.user?.role === 'citizen') router.replace('/citizen')
        else router.replace('/dashboard')
      } else {
        toast.error(res.message || 'Login failed')
      }
    } finally {
      setLoading(false)
    }
  }

  const onSignup = async (data) => {
    try {
      setLoading(true)
      const res = await registerUser({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        role: data.role || 'citizen',
        location: {
          state: data.state || 'State',
          district: data.district || 'District',
          block: data.block || 'Block',
          village: data.village || 'Village'
        }
      })
      if (res.success) {
        toast.success('Account created!')
        router.replace('/citizen')
      } else {
        toast.error(res.message || 'Sign up failed')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-primary-50 to-white flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center"><Shield className="h-7 w-7 text-primary-600" /></div>
          <h1 className="text-display text-gray-900 mt-4">Smart Health – Access</h1>
          <p className="text-body-lg text-gray-600 mt-2">Sign in or create your citizen account to continue.</p>
        </div>

        <div className="health-card">
          <div className="flex gap-2 mb-6">
            <button className={`btn-secondary ${mode==='login' ? 'bg-gray-200' : ''}`} onClick={() => { setMode('login'); reset(); }}>Login</button>
            <button className={`btn-secondary ${mode==='signup' ? 'bg-gray-200' : ''}`} onClick={() => { setMode('signup'); reset(); }}>Sign up</button>
          </div>
          {mode === 'login' ? (
            <div>
              {apiConnected === false && (
                <div className="mb-4 p-3 rounded-xl bg-danger-50 text-danger-700 text-center animate-pulse shadow">
                  Backend not connected
                </div>
              )}
              {apiConnected !== false && (
                <form className="space-y-5" onSubmit={handleSubmit(onLogin)}>
                  <div>
                    <label className="form-label">Email</label>
                    <input className="form-input" type="email" placeholder="you@example.com" {...register('email', { required: 'Email is required' })} />
                    {errors.email && <p className="form-error flex items-center"><AlertCircle className="h-4 w-4 mr-1" />{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="form-label">Password</label>
                    <div className="relative">
                      <input className="form-input pr-10" type={showPassword ? 'text' : 'password'} placeholder="••••••••" {...register('password', { required: 'Password is required' })} />
                      <button type="button" className="absolute inset-y-0 right-0 pr-3 flex items-center" onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <EyeOff className="h-5 w-5 text-gray-400" /> : <Eye className="h-5 w-5 text-gray-400" />}
                      </button>
                    </div>
                    {errors.password && <p className="form-error flex items-center"><AlertCircle className="h-4 w-4 mr-1" />{errors.password.message}</p>}
                  </div>
                  <div className="flex items-center justify-between">
                    <a href="/auth/reset" className="text-primary-600 hover:underline text-sm font-medium">Forgot password?</a>
                    <a href="/auth/register" className="text-primary-600 hover:underline text-sm font-medium">Register here</a>
                  </div>
                  <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center">
                    {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <LogIn className="h-4 w-4 mr-2" />}
                    {loading ? 'Signing in...' : 'Sign in'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <form className="space-y-5" onSubmit={handleSubmit(onSignup)}>
              {/* ...existing code... */}
            </form>
          )}
        </div>
      </div>
    </div>
  )
}


