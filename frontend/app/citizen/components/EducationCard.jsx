'use client'

export default function EducationCard({ title, content }) {
  return (
    <div className="health-card">
      <h3 className="text-h4 text-gray-900 mb-2">{title}</h3>
      <p className="text-body text-gray-700">{content}</p>
    </div>
  )
}


