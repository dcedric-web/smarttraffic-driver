import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { TrafficCone, ChevronRight } from 'lucide-react'

const LANGUAGES = [
  { value: 'en', label: 'English', icon: '🇬🇧' },
  { value: 'rw', label: 'Kinyarwanda', icon: '🇷🇼' },
]

const VEHICLES = [
  { value: 'car',        label: 'Car',       icon: '🚗' },
  { value: 'motorcycle', label: 'Moto',      icon: '🏍️' },
  { value: 'minibus',    label: 'Matatu',    icon: '🚐' },
  { value: 'truck',      label: 'Truck',     icon: '🚛' },
]

const NOTIF_OPTIONS = [
  { key: 'closures',      label: 'Road closures',        sub: 'Instant alert when a road closes' },
  { key: 'congestion',    label: 'Heavy congestion',     sub: 'Warned before you reach a slowdown' },
  { key: 'announcements', label: 'Authority notices',    sub: 'Official broadcasts from RTDA' },
  { key: 'emergency',     label: 'Emergency vehicles',   sub: 'Alert when an emergency route is active' },
]

export default function Onboarding() {
  const { completeOnboarding } = useApp()
  const [step, setStep] = useState(0)
  const [prefs, setPrefs] = useState({
    language: 'en',
    vehicleType: 'car',
    notifications: { closures: true, congestion: true, announcements: true, emergency: true },
  })

  function setLang(v)    { setPrefs(p => ({ ...p, language: v })) }
  function setVehicle(v) { setPrefs(p => ({ ...p, vehicleType: v })) }
  function toggleNotif(key) {
    setPrefs(p => ({ ...p, notifications: { ...p.notifications, [key]: !p.notifications[key] } }))
  }

  const steps = [
    {
      title: 'Choose your language',
      sub: 'All road alerts and navigation will be in this language.',
      content: (
        <div className="option-grid">
          {LANGUAGES.map(l => (
            <button
              key={l.value}
              className={`option-btn${prefs.language === l.value ? ' selected' : ''}`}
              onClick={() => setLang(l.value)}
            >
              <div className="option-icon">{l.icon}</div>
              {l.label}
            </button>
          ))}
        </div>
      )
    },
    {
      title: 'What do you drive?',
      sub: 'We use this to suggest roads that fit your vehicle.',
      content: (
        <div className="option-grid">
          {VEHICLES.map(v => (
            <button
              key={v.value}
              className={`option-btn${prefs.vehicleType === v.value ? ' selected' : ''}`}
              onClick={() => setVehicle(v.value)}
            >
              <div className="option-icon">{v.icon}</div>
              {v.label}
            </button>
          ))}
        </div>
      )
    },
    {
      title: 'Choose your alerts',
      sub: 'Pick what you want to be notified about.',
      content: (
        <div>
          {NOTIF_OPTIONS.map(n => (
            <div key={n.key} className="pref-row" style={{ padding: '13px 0' }} onClick={() => toggleNotif(n.key)}>
              <div className="pref-label">
                <div>{n.label}</div>
                <div className="pref-sub">{n.sub}</div>
              </div>
              <div className={`toggle${prefs.notifications[n.key] ? ' on' : ''}`}>
                <div className="toggle-thumb" />
              </div>
            </div>
          ))}
        </div>
      )
    },
  ]

  const current = steps[step]
  const isLast  = step === steps.length - 1

  return (
    <div className="onboard-wrap">
      <div className="onboard-hero">
        <div className="onboard-icon">
          <TrafficCone size={34} color="#0A1628" />
        </div>
        <h1>SmartTraffic <span style={{ color: 'var(--teal)' }}>RW</span></h1>
        <p>Live road conditions, AI routing, and real-time alerts — all in one app.</p>
      </div>

      <div className="step-indicator">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`step-dot${i === step ? ' active' : i < step ? ' done' : ''}`}
          />
        ))}
      </div>

      <div className="onboard-card">
        <h2>{current.title}</h2>
        <p style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 16 }}>{current.sub}</p>
        {current.content}
      </div>

      <button
        className="next-btn"
        onClick={() => isLast ? completeOnboarding(prefs) : setStep(s => s + 1)}
      >
        {isLast ? 'Start navigating' : (
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            Continue <ChevronRight size={18} />
          </span>
        )}
      </button>

      {!isLast && (
        <button className="skip-btn" onClick={() => completeOnboarding(prefs)}>
          Skip setup
        </button>
      )}
    </div>
  )
}
