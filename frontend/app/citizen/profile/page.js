'use client'

import { useAuth } from '@/context/AuthContext'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import api, { reportsAPI } from '@/services/api'

export default function CitizenProfilePage() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState(null)
  const [reports, setReports] = useState([])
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
        const prof = await api.get('/users/profile')
        setProfile(prof?.data || prof)
        const my = await reportsAPI.getMyReports()
        const items = my?.data?.reports || my?.reports || my || []
        setReports(Array.isArray(items) ? items : [])
      } catch (e) {
        setError('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user, isAuthenticated, router])

  if (loading) return <div className="container-modern section-modern">Loading...</div>
  if (error) return <div className="container-modern section-modern text-danger-600">{error}</div>

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-primary-50 to-white">
      <div className="container-modern section-modern">
        <div className="mb-8">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary-100 text-primary-700 text-caption">Your Account</div>
          <h1 className="text-display text-gray-900 mt-3">My Profile</h1>
          <p className="text-body-lg text-gray-600 mt-2">Manage your info and review the reports you’ve submitted.</p>
        </div>
        <div className="health-card mb-8">
          <h2 className="text-h3 text-gray-900">{profile?.name}</h2>
          <p className="text-body text-gray-700">{profile?.email}</p>
          <p className="text-body text-gray-700">{profile?.phone}</p>
          <p className="text-body-sm text-gray-500 mt-2">{profile?.location?.village}, {profile?.location?.block}, {profile?.location?.district}, {profile?.location?.state}</p>
        </div>

        <h2 className="text-h2 text-gray-900 mb-4">My Reports</h2>
        <div className="data-table overflow-hidden">
          <table className="min-w-full">
            <thead>
              <tr>
                <th>Symptoms</th>
                <th>Status</th>
                <th>Severity</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {reports.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-600">No reports yet</td></tr>
              ) : reports.map((r) => (
                <tr key={r._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">{Array.isArray(r.symptoms) ? r.symptoms.map(s => s.name).join(', ') : '—'}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className="status-badge status-info">{r.status}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">{r.severity}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(r.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}


