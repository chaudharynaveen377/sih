'use client'

import { useForm } from 'react-hook-form'
import { reportsAPI } from '@/services/api'
import toast from 'react-hot-toast'
import { useState } from 'react'

export default function ReportForm() {
  const { register, handleSubmit, reset } = useForm()
  const [loading, setLoading] = useState(false)

  const onSubmit = async (form) => {
    // Shape payload to backend HealthReport validation
    const payload = {
      patient: {
        name: form.name || 'Self',
        age: Number(form.age || 25),
        gender: form.gender || 'other',
        phone: form.phone || undefined,
      },
      location: {
        state: form.state || 'State',
        district: form.district || 'District',
        block: form.block || 'Block',
        village: form.village || 'Village',
      },
      symptoms: (form.symptoms || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
        .map(name => ({ name, severity: 'moderate' })),
      waterSource: {
        type: form.water_source || 'other',
        location: form.water_location || '',
        isTested: false,
      },
      sanitation: {
        hasToilet: form.hasToilet === 'yes',
      },
      suspectedDiseases: [],
      language: 'en',
    }

    try {
      setLoading(true)
      const fd = new FormData()
      Object.entries(payload).forEach(([k, v]) => {
        fd.append(k, typeof v === 'object' ? JSON.stringify(v) : v)
      })
      await reportsAPI.createReport(fd)
      toast.success('Report submitted')
      reset()
    } catch (e) {
      toast.error('Failed to submit report')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 health-card">
      <div>
        <h3 className="text-h3 text-gray-900">Your Details</h3>
        <p className="text-body-sm text-gray-500 mt-1">Provide basic information so we can reach you if needed.</p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="form-label">Full Name</label>
            <input className="form-input" {...register('name')} placeholder="e.g., Riya Das" />
          </div>
          <div>
            <label className="form-label">Phone</label>
            <input className="form-input" {...register('phone')} placeholder="10-digit phone" />
          </div>
          <div>
            <label className="form-label">Age</label>
            <input className="form-input" type="number" {...register('age')} placeholder="e.g., 28" />
          </div>
          <div>
            <label className="form-label">Gender</label>
            <select className="form-input" {...register('gender')}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-h3 text-gray-900">Location</h3>
        <p className="text-body-sm text-gray-500 mt-1">Tell us where this issue is observed.</p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="form-label">State</label>
            <input className="form-input" {...register('state')} placeholder="State" />
          </div>
          <div>
            <label className="form-label">District</label>
            <input className="form-input" {...register('district')} placeholder="District" />
          </div>
          <div>
            <label className="form-label">Block</label>
            <input className="form-input" {...register('block')} placeholder="Block" />
          </div>
          <div>
            <label className="form-label">Village</label>
            <input className="form-input" {...register('village')} placeholder="Village" />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-h3 text-gray-900">Symptoms / Water Issue</h3>
        <p className="text-body-sm text-gray-500 mt-1">List symptoms separated by commas. Example: Fever, Nausea</p>
        <div className="mt-4">
          <input className="form-input" {...register('symptoms')} placeholder="Fever, Nausea" />
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="form-label">Water Source</label>
            <select className="form-input" {...register('water_source')}>
              <option value="tap">Tap</option>
              <option value="well">Well</option>
              <option value="hand_pump">Hand Pump</option>
              <option value="river">River</option>
              <option value="pond">Pond</option>
              <option value="tank">Tank</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="form-label">Water Source Location (optional)</label>
            <input className="form-input" {...register('water_location')} placeholder="Nearby landmark or address" />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-h3 text-gray-900">Sanitation</h3>
        <div className="mt-4">
          <label className="form-label">Toilet at home?</label>
          <select className="form-input" {...register('hasToilet')}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Submitting...' : 'Submit Report'}
        </button>
        <span className="text-body-sm text-gray-500">Average completion time: under 1 minute</span>
      </div>
    </form>
  )
}


