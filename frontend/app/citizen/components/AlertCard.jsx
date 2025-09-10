'use client'

import { AlertTriangle, MapPin, Clock } from 'lucide-react'

export default function AlertCard({ alert }) {
  return (
    <div className={`alert-card ${alert.severity === 'critical' ? 'alert-critical' : alert.severity === 'high' ? 'alert-high' : alert.severity === 'medium' ? 'alert-medium' : 'alert-low'}`}>
      <div className="flex items-center gap-3 mb-2">
        <AlertTriangle className="h-5 w-5" />
        <h3 className="text-h4 text-gray-900">{alert.title}</h3>
      </div>
      <p className="text-body text-gray-700">{alert.description}</p>
      <div className="flex items-center gap-4 text-body-sm text-gray-500 mt-3">
        <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {alert.location?.block || '—'}</span>
        <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {new Date(alert.validFrom || alert.date || alert.createdAt || Date.now()).toLocaleString()}</span>
      </div>
    </div>
  )
}


