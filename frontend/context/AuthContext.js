'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import api from '@/services/api'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(null)
  const router = useRouter()

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = Cookies.get('token')
      if (savedToken) {
        try {
          setToken(savedToken)
          api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`
          
          // Fetch user profile
          const response = await api.get(`/users/profile?t=${Date.now()}`)
          if (response.status === 200 && response.data?.success && response.data?.data?.user) {
            setUser(response.data.data.user)
          } else if (response.status === 304 && user) {
            // keep existing user on 304
            setUser(user)
          }
        } catch (error) {
          console.error('Auth initialization error:', error)
          // Clear invalid token
          Cookies.remove('token')
          setToken(null)
          delete api.defaults.headers.common['Authorization']
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  // Login function
  const login = async (email, password) => {
    try {
      setLoading(true)
      const response = await api.post('/users/login', { email, password })
      
      if (response.data.success) {
        const { user: userData, token: userToken } = response.data.data
        
        // Save token to cookies
        Cookies.set('token', userToken, { expires: 7, secure: true, sameSite: 'strict' })
        
        // Set auth headers
        api.defaults.headers.common['Authorization'] = `Bearer ${userToken}`
        
        // Update state
        setUser(userData)
        setToken(userToken)
        
        return { success: true, user: userData }
      } else {
        return { success: false, message: response.data.message }
      }
    } catch (error) {
      console.error('Login error:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed. Please try again.' 
      }
    } finally {
      setLoading(false)
    }
  }

  // Register function
  const register = async (userData) => {
    try {
      setLoading(true)
      const response = await api.post('/users/register', userData)
      
      if (response.data.success) {
        const { user: newUser, token: userToken } = response.data.data
        
        // Save token to cookies
        Cookies.set('token', userToken, { expires: 7, secure: true, sameSite: 'strict' })
        
        // Set auth headers
        api.defaults.headers.common['Authorization'] = `Bearer ${userToken}`
        
        // Update state
        setUser(newUser)
        setToken(userToken)
        
        return { success: true, user: newUser }
      } else {
        return { success: false, message: response.data.message }
      }
    } catch (error) {
      console.error('Registration error:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed. Please try again.' 
      }
    } finally {
      setLoading(false)
    }
  }

  // Logout function
  const logout = () => {
    // Clear cookies
    Cookies.remove('token')
    
    // Clear auth headers
    delete api.defaults.headers.common['Authorization']
    
    // Clear state
    setUser(null)
    setToken(null)
    
    // Redirect to home
    router.push('/')
  }

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/users/profile', profileData)
      
      if (response.data.success) {
        setUser(response.data.data.user)
        return { success: true, user: response.data.data.user }
      } else {
        return { success: false, message: response.data.message }
      }
    } catch (error) {
      console.error('Profile update error:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Profile update failed. Please try again.' 
      }
    }
  }

  // Change password
  const changePassword = async (currentPassword, newPassword) => {
    try {
      const response = await api.put('/users/change-password', {
        currentPassword,
        newPassword
      })
      
      if (response.data.success) {
        return { success: true }
      } else {
        return { success: false, message: response.data.message }
      }
    } catch (error) {
      console.error('Password change error:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Password change failed. Please try again.' 
      }
    }
  }

  // Forgot password
  const forgotPassword = async (email) => {
    try {
      const response = await api.post('/users/forgot-password', { email })
      return { 
        success: response.data.success, 
        message: response.data.message 
      }
    } catch (error) {
      console.error('Forgot password error:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to send reset email. Please try again.' 
      }
    }
  }

  // Reset password
  const resetPassword = async (token, newPassword) => {
    try {
      const response = await api.post('/users/reset-password', {
        token,
        newPassword
      })
      return { 
        success: response.data.success, 
        message: response.data.message 
      }
    } catch (error) {
      console.error('Reset password error:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Password reset failed. Please try again.' 
      }
    }
  }

  // Verify email
  const verifyEmail = async (token) => {
    try {
      const response = await api.get(`/users/verify/${token}`)
      return { 
        success: response.data.success, 
        message: response.data.message 
      }
    } catch (error) {
      console.error('Email verification error:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Email verification failed. Please try again.' 
      }
    }
  }

  // Resend verification email
  const resendVerification = async (email) => {
    try {
      const response = await api.post('/users/resend-verification', { email })
      return { 
        success: response.data.success, 
        message: response.data.message 
      }
    } catch (error) {
      console.error('Resend verification error:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to resend verification email. Please try again.' 
      }
    }
  }

  // Check if user has permission
  const hasPermission = (permission) => {
    if (!user) return false
    
    const permissions = {
      'view_dashboard': ['admin', 'health_officer', 'asha_worker'],
      'create_report': ['admin', 'health_officer', 'asha_worker', 'community_volunteer', 'citizen'],
      'view_reports': ['admin', 'health_officer', 'asha_worker', 'community_volunteer'],
      'create_alert': ['admin', 'health_officer'],
      'view_alerts': ['admin', 'health_officer', 'asha_worker', 'community_volunteer', 'citizen'],
      'manage_users': ['admin'],
      'view_analytics': ['admin', 'health_officer'],
      'water_quality_test': ['admin', 'health_officer', 'asha_worker'],
      'investigate_reports': ['admin', 'health_officer', 'asha_worker']
    }
    
    return permissions[permission]?.includes(user.role) || false
  }

  // Check if user has role
  const hasRole = (roles) => {
    if (!user) return false
    return Array.isArray(roles) ? roles.includes(user.role) : roles === user.role
  }

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!user && !!token
  }

  // Get user's full name
  const getUserDisplayName = () => {
    if (!user) return ''
    return user.name || user.email || 'User'
  }

  // Get user's role display name
  const getUserRoleDisplayName = () => {
    if (!user) return ''
    
    const roleNames = {
      'admin': 'Administrator',
      'health_officer': 'Health Officer',
      'asha_worker': 'ASHA Worker',
      'community_volunteer': 'Community Volunteer',
      'citizen': 'Citizen'
    }
    
    return roleNames[user.role] || user.role
  }

  const value = {
    user,
    loading,
    token,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
    verifyEmail,
    resendVerification,
    hasPermission,
    hasRole,
    isAuthenticated,
    getUserDisplayName,
    getUserRoleDisplayName
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
