'use client'

import { useAuth } from '@/context/AuthContext'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { alertsAPI } from '@/services/api'
import AlertCard from '../components/AlertCard'

export default function CitizenAlertsPage() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/login')
      return
    }
    if (user?.role !== 'citizen') {
      router.replace('/dashboard')
      return
    }
    const load = async () => {
      try {
        const data = await alertsAPI.getAlerts()
        setAlerts(Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : (data?.data?.alerts || []))
      } catch (e) {
        setError('Failed to load alerts')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user, isAuthenticated, router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-primary-50 to-white">
      <div className="container-modern section-modern">
        <div className="mb-8">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-danger-100 text-danger-700 text-caption">Stay Informed</div>
          <h1 className="text-display text-gray-900 mt-3">Health Alerts Near You</h1>
          <p className="text-body-lg text-gray-600 mt-2">Timely alerts help you take quick, informed actions to stay safe.</p>
        </div>
        {loading ? (
          <div className="text-gray-600">Loading...</div>
        ) : error ? (
          <div className="text-danger-600">{error}</div>
        ) : alerts.length === 0 ? (
          <div className="text-gray-600">No alerts found</div>
        ) : (
          <div className="grid-3">
            {alerts.map((a) => (
              <AlertCard key={a._id || a.id} alert={a} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


