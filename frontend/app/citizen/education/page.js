
"use client"

import { useRef, useState, useEffect } from "react"
import { ArrowDown, Droplet, ShieldCheck, Info, Thermometer, AlertTriangle, Biohazard, Syringe, Bug, Shield, ChevronDown, Phone, MapPin, FileText } from "lucide-react"
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'

const healthTips = [
  {
    icon: <Droplet className="h-7 w-7 text-primary-500" />,
    tip: "Drink 8 glasses of clean water daily."
  },
  {
    icon: <ShieldCheck className="h-7 w-7 text-success-500" />,
    tip: "Wash fruits and vegetables before eating."
  },
  {
    icon: <Droplet className="h-7 w-7 text-primary-400" />,
    tip: "Store water in clean, covered containers."
  },
  {
    icon: <Bug className="h-7 w-7 text-warning-500" />,
    tip: "Use mosquito nets during monsoon season."
  }
]

const waterSafety = [
  {
    icon: <Thermometer className="h-8 w-8 text-primary-500" />,
    title: "Safe TDS Range",
    value: "30–300 ppm",
    desc: "Total Dissolved Solids (TDS) in this range is safe for drinking.",
    tooltip: "TDS above 300 ppm may indicate impurities."
  },
  {
    icon: <Droplet className="h-8 w-8 text-success-500" />,
    title: "Ideal pH",
    value: "6.5–8.5",
    desc: "Drinking water should have a pH between 6.5 and 8.5.",
    tooltip: "pH outside this range can be harmful."
  },
  {
    icon: <AlertTriangle className="h-8 w-8 text-danger-500" />,
    title: "Unsafe Water Signs",
    value: "Color, Odor, Particles",
    desc: "Unusual color, smell, or floating particles = unsafe.",
    tooltip: "Boil or filter water if you notice these signs."
  }
]

const diseases = [
  {
    icon: <Biohazard className="h-7 w-7 text-danger-500" />,
    name: "Cholera",
    symptoms: "Severe diarrhea, vomiting, dehydration.",
    prevention: "Drink safe water, wash hands, cook food well."
  },
  {
    icon: <Droplet className="h-7 w-7 text-primary-500" />,
    name: "Diarrhea",
    symptoms: "Loose stools, stomach pain, weakness.",
    prevention: "Use clean water, maintain hygiene."
  },
  {
    icon: <Syringe className="h-7 w-7 text-warning-500" />,
    name: "Typhoid",
    symptoms: "Fever, headache, stomach pain.",
    prevention: "Vaccination, safe water, handwashing."
  },
  {
    icon: <Bug className="h-7 w-7 text-success-500" />,
    name: "Malaria",
    symptoms: "Fever, chills, sweating.",
    prevention: "Use mosquito nets, remove stagnant water."
  },
  {
    icon: <Bug className="h-7 w-7 text-danger-400" />,
    name: "Dengue",
    symptoms: "High fever, joint pain, rash.",
    prevention: "Avoid mosquito bites, cover water containers."
  },
  {
    icon: <Shield className="h-7 w-7 text-primary-600" />,
    name: "Jaundice",
    symptoms: "Yellow skin/eyes, fatigue, nausea.",
    prevention: "Drink clean water, maintain hygiene."
  }
]

const quizQ = {
  question: "What’s the safe level of pH for drinking water?",
  options: ["4.0–5.0", "6.5–8.5", "9.0–10.5", "Above 12"],
  answer: 1,
  explanation: "Safe drinking water should have a pH between 6.5 and 8.5."
}

const faqs = [
  {
    q: "How do I know if my water is safe?",
    a: "Check for clear color, no odor, and no floating particles. If unsure, boil or filter before use."
  },
  {
    q: "What should I do if someone shows diarrhea symptoms?",
    a: "Give clean fluids, keep them hydrated, and seek medical help if symptoms persist."
  },
  {
    q: "Who should I contact for water supply issues?",
    a: "Contact your local ASHA worker or nearest health center for assistance."
  }
]

export default function EducationPage() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const tipsRef = useRef(null)
  const [quizState, setQuizState] = useState({ selected: null, show: false })
  const [faqOpen, setFaqOpen] = useState(Array(faqs.length).fill(false))

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/login')
      return
    }
    if (user?.role !== 'citizen') {
      router.replace('/dashboard')
    }
  }, [user, isAuthenticated, router])

  const scrollToTips = () => {
    tipsRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <div className="bg-gradient-to-br from-primary-50 via-success-50 to-white min-h-screen">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 flex flex-col items-center justify-center text-center bg-gradient-to-br from-primary-100 via-success-100 to-white overflow-hidden">
        <div className="max-w-2xl mx-auto z-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">Awareness & Education</h1>
          <p className="text-lg md:text-xl text-gray-700 mb-8">Empowering citizens with knowledge to stay safe, healthy, and protected from water-borne diseases.</p>
          <button onClick={scrollToTips} className="btn-primary px-8 py-3 text-lg rounded-xl shadow-lg animate-bounce">
            Learn More <ArrowDown className="ml-2 h-5 w-5" />
          </button>
        </div>
        {/* Hero Illustration (Lottie or SVG) */}
        <div className="absolute right-0 bottom-0 w-1/2 max-w-md opacity-80 pointer-events-none hidden md:block">
          <img src="https://assets10.lottiefiles.com/packages/lf20_2ks3pjua.json" alt="Clean Water Animation" className="w-full h-auto" />
        </div>
      </section>

      {/* Daily Health Tips */}
      <section ref={tipsRef} className="container-modern section-modern">
        <h2 className="text-h2 text-gray-900 mb-8 text-center">Daily Health Tips</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-7">
          {healthTips.map((tip, i) => (
            <div key={i} className="rounded-2xl bg-white shadow-lg p-7 flex flex-col items-center text-center hover:-translate-y-1 hover:shadow-2xl transition-all group">
              <div className="mb-3">{tip.icon}</div>
              <p className="text-lg text-gray-700 font-medium">{tip.tip}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Water Safety Education */}
      <section className="container-modern section-modern">
        <h2 className="text-h2 text-gray-900 mb-8 text-center">Water Safety Education</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {waterSafety.map((item, i) => (
            <div key={i} className="rounded-2xl bg-gradient-to-br from-primary-50 to-success-50 shadow-lg p-8 flex flex-col items-center text-center relative group">
              <div className="mb-3">{item.icon}</div>
              <div className="text-2xl font-bold text-primary-700 mb-1">{item.value}</div>
              <div className="text-lg text-gray-800 font-semibold mb-2">{item.title}</div>
              <p className="text-gray-600 mb-2">{item.desc}</p>
              <span className="text-primary-500 text-sm cursor-pointer group-hover:underline" title={item.tooltip}>Learn more</span>
            </div>
          ))}
        </div>
      </section>

      {/* Disease Awareness Section */}
      <section className="container-modern section-modern">
        <h2 className="text-h2 text-gray-900 mb-8 text-center">Disease Awareness</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-7">
          {diseases.map((d, i) => (
            <div key={i} className="rounded-2xl bg-white shadow-lg p-7 flex flex-col items-center text-center hover:-translate-y-1 hover:shadow-2xl transition-all group">
              <div className="mb-2">{d.icon}</div>
              <div className="text-lg font-bold text-gray-900 mb-1">{d.name}</div>
              <div className="text-sm text-gray-700 mb-1"><span className="font-semibold">Symptoms:</span> {d.symptoms}</div>
              <div className="text-sm text-success-700"><span className="font-semibold">Prevention:</span> {d.prevention}</div>
            </div>
          ))}
        </div>
        <div className="mt-6 text-center">
          <span className="inline-block bg-danger-50 text-danger-700 px-4 py-2 rounded-full font-semibold text-sm">Seek medical help if symptoms persist.</span>
        </div>
      </section>

      {/* Interactive Quiz Section */}
      <section className="container-modern section-modern">
        <h2 className="text-h2 text-gray-900 mb-8 text-center">Test Your Knowledge</h2>
        <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="text-lg font-semibold mb-4">{quizQ.question}</div>
          <div className="grid grid-cols-1 gap-3 mb-4">
            {quizQ.options.map((opt, i) => (
              <button
                key={i}
                className={`w-full py-3 rounded-lg border text-base font-medium transition-all ${quizState.selected === i ? (i === quizQ.answer ? 'bg-success-100 border-success-500 text-success-700' : 'bg-danger-100 border-danger-500 text-danger-700') : 'bg-gray-50 border-gray-200 text-gray-800 hover:bg-primary-50 hover:border-primary-400'}`}
                disabled={quizState.show}
                onClick={() => setQuizState({ selected: i, show: true })}
              >
                {opt}
              </button>
            ))}
          </div>
          {quizState.show && (
            <div className={`mt-3 text-base font-semibold ${quizState.selected === quizQ.answer ? 'text-success-700' : 'text-danger-700'}`}>{quizState.selected === quizQ.answer ? 'Correct!' : 'Incorrect.'}</div>
          )}
          {quizState.show && (
            <div className="mt-1 text-gray-600 text-sm">{quizQ.explanation}</div>
          )}
          {quizState.show && (
            <button className="btn-secondary mt-4" onClick={() => setQuizState({ selected: null, show: false })}>Try Again</button>
          )}
        </div>
      </section>

      {/* FAQs Section */}
      <section className="container-modern section-modern">
        <h2 className="text-h2 text-gray-900 mb-8 text-center">FAQs</h2>
        <div className="max-w-2xl mx-auto divide-y divide-gray-200 rounded-2xl bg-white shadow-lg">
          {faqs.map((faq, i) => (
            <div key={i}>
              <button
                className="w-full flex items-center justify-between px-6 py-5 text-left text-lg font-medium text-gray-800 focus:outline-none"
                onClick={() => setFaqOpen(faqOpen.map((v, idx) => idx === i ? !v : v))}
              >
                {faq.q}
                <ChevronDown className={`ml-2 h-5 w-5 transition-transform ${faqOpen[i] ? 'rotate-180' : ''}`} />
              </button>
              {faqOpen[i] && (
                <div className="px-6 pb-5 text-gray-600 text-base animate-fade-in-up">{faq.a}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Emergency Resources */}
      <section className="container-modern section-modern">
        <h2 className="text-h2 text-gray-900 mb-8 text-center">Emergency Resources</h2>
        <div className="bg-gradient-to-br from-danger-50 to-primary-50 rounded-2xl shadow-lg p-8 flex flex-col md:flex-row items-center justify-center gap-6">
          <button className="btn-primary flex-1 text-lg py-4 rounded-xl flex items-center justify-center gap-2">
            <Phone className="h-5 w-5" /> Call Nearest ASHA Worker
          </button>
          <button className="btn-success flex-1 text-lg py-4 rounded-xl flex items-center justify-center gap-2">
            <MapPin className="h-5 w-5" /> Locate Nearest Health Center
          </button>
          <button className="btn-secondary flex-1 text-lg py-4 rounded-xl flex items-center justify-center gap-2">
            <FileText className="h-5 w-5" /> Submit Water Issue Report
          </button>
        </div>
      </section>

      {/* Educational Videos / Infographics */}
      <section className="container-modern section-modern">
        <h2 className="text-h2 text-gray-900 mb-8 text-center">Learn More with Short Videos</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="rounded-2xl overflow-hidden shadow-lg bg-white">
            <iframe className="w-full aspect-video" src="https://www.youtube.com/embed/9iMGFqMmUFs" title="How to purify water at home" allowFullScreen></iframe>
            <div className="p-4 text-base font-semibold text-gray-800">How to purify water at home</div>
          </div>
          <div className="rounded-2xl overflow-hidden shadow-lg bg-white">
            <iframe className="w-full aspect-video" src="https://www.youtube.com/embed/eZw4Ga3jg3E" title="Handwashing demo" allowFullScreen></iframe>
            <div className="p-4 text-base font-semibold text-gray-800">Handwashing demo</div>
          </div>
          <div className="rounded-2xl overflow-hidden shadow-lg bg-white">
            <iframe className="w-full aspect-video" src="https://www.youtube.com/embed/8Q2WnCkBTw0" title="How malaria spreads" allowFullScreen></iframe>
            <div className="p-4 text-base font-semibold text-gray-800">How malaria spreads</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-16 py-8 bg-gradient-to-r from-primary-50 to-success-50 border-t border-gray-200">
        <div className="container-modern flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap gap-4 text-sm font-medium text-primary-700">
            <a href="/citizen" className="hover:underline">Home</a>
            <a href="/citizen/reports" className="hover:underline">Report Issue</a>
            <a href="/citizen/alerts" className="hover:underline">Alerts</a>
            <a href="/citizen/profile" className="hover:underline">Profile</a>
          </div>
          <div className="text-xs text-gray-500 text-center mt-2 md:mt-0">This is an awareness platform. For medical emergencies, please contact a doctor immediately.</div>
        </div>
      </footer>
    </div>
  )
}


