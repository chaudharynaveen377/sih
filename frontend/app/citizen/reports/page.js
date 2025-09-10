'use client'

import ReportForm from '../components/ReportForm'
import { useAuth } from '@/context/AuthContext'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function CitizenReportsPage() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/login')
      return
    }
    if (user?.role !== 'citizen') {
      router.replace('/dashboard')
    }
  }, [user, isAuthenticated, router])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-modern section-modern">
        <h1 className="text-h1 text-gray-900 mb-6">Submit Health/Water Report</h1>
        <ReportForm />
      </div>
    </div>
  )
}


