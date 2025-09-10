'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, AlertTriangle, BookOpen, UserCircle } from 'lucide-react'

export default function CitizenDashboardPage() {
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-primary-50 to-white">
      <div className="container-modern section-modern">
        {/* Hero */}
        <div className="mb-10">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary-100 text-primary-700 text-caption">
            Empowering Communities
          </div>
          <h1 className="text-display text-gray-900 mt-3">Welcome to the Citizen Portal</h1>
          <p className="text-body-lg text-gray-600 mt-3 max-w-2xl">
            Quickly report health or water issues, stay updated with local alerts, learn prevention tips, and manage your profile.
          </p>
        </div>

        {/* Actions */}
        <div className="grid-4">
          <Link href="/citizen/reports" className="health-card hover:shadow-xl transition-all">
            <FileText className="h-8 w-8 text-primary-600 mb-3" />
            <h3 className="text-h3 text-gray-900">Submit a Report</h3>
            <p className="text-body text-gray-600 mt-1">Report symptoms or water problems in your area to help us respond faster.</p>
          </Link>
          <Link href="/citizen/alerts" className="health-card hover:shadow-xl transition-all">
            <AlertTriangle className="h-8 w-8 text-danger-600 mb-3" />
            <h3 className="text-h3 text-gray-900">View Health Alerts</h3>
            <p className="text-body text-gray-600 mt-1">See active alerts and important announcements for your location.</p>
          </Link>
          <Link href="/citizen/education" className="health-card hover:shadow-xl transition-all">
            <BookOpen className="h-8 w-8 text-success-600 mb-3" />
            <h3 className="text-h3 text-gray-900">Awareness & Tips</h3>
            <p className="text-body text-gray-600 mt-1">Simple steps to keep your family safe from water-borne diseases.</p>
          </Link>
          <Link href="/citizen/profile" className="health-card hover:shadow-xl transition-all">
            <UserCircle className="h-8 w-8 text-gray-700 mb-3" />
            <h3 className="text-h3 text-gray-900">My Profile</h3>
            <p className="text-body text-gray-600 mt-1">Update your info and review all reports you have submitted.</p>
          </Link>
        </div>

        {/* Helpers */}
        <div className="mt-10 grid-3">
          <div className="metric-card">
            <h4 className="text-h4 text-gray-900">When to submit a report?</h4>
            <p className="text-body text-gray-600 mt-2">If you notice symptoms like diarrhea, vomiting, or if your water looks, smells, or tastes unusual.</p>
          </div>
          <div className="metric-card">
            <h4 className="text-h4 text-gray-900">How alerts help you</h4>
            <p className="text-body text-gray-600 mt-2">Alerts inform you about risks nearby and actions to take to stay safe.</p>
          </div>
          <div className="metric-card">
            <h4 className="text-h4 text-gray-900">Your data is protected</h4>
            <p className="text-body text-gray-600 mt-2">We only use your information to improve public health response in your community.</p>
          </div>
        </div>
      </div>
    </div>
  )
}


 