import { useState } from 'react'
import { submitReport } from '../api/client.js'
import { CheckCircle } from 'lucide-react'

const TYPES = [
  { value: 'accident',     label: 'Accident',    icon: '💥' },
  { value: 'hazard',       label: 'Hazard',      icon: '⚠️' },
  { value: 'road_closure', label: 'Blocked',     icon: '🚧' },
  { value: 'congestion',   label: 'Traffic',     icon: '🚗' },
  { value: 'construction', label: 'Works',       icon: '🏗️' },
  { value: 'other',        label: 'Other',       icon: '📍' },
]

export default function ReportPage() {
  const [type, setType]         = useState('')
  const [description, setDesc]  = useState('')
  const [submitted, setSubmit]  = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  async function handleSubmit() {
    if (!type) { setError('Please select a report type.'); return }
    setLoading(true)
    setError('')
    try {
      // Use a placeholder location — in Sprint 6 we'll use real GPS
      await submitReport({
        report_type: type,
        description: description || null,
        lat: -1.9441,
        lng: 30.0619,
      })
      setSubmit(true)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="page">
        <div className="page-header"><h1>Report</h1></div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 24px', gap: 16 }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--green-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle size={30} color="var(--green)" />
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, textAlign: 'center' }}>Report submitted</div>
          <div style={{ fontSize: 13, color: 'var(--text-dim)', textAlign: 'center', lineHeight: 1.6 }}>
            Thank you. Your report has been sent to the authority portal for verification. If confirmed, it will appear on the live map for all drivers.
          </div>
          <button
            className="submit-btn"
            style={{ marginTop: 16 }}
            onClick={() => { setSubmit(false); setType(''); setDesc('') }}
          >
            Submit another report
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Report a hazard</h1>
        <p>Help other drivers by reporting what you see on the road</p>
      </div>
      <div className="section">
        <div className="section-title">What are you reporting?</div>
        <div className="report-type-grid">
          {TYPES.map(t => (
            <button
              key={t.value}
              className={`report-type-btn${type === t.value ? ' selected' : ''}`}
              onClick={() => setType(t.value)}
            >
              <span className="report-type-icon">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        <div className="section-title" style={{ marginTop: 8 }}>Details (optional)</div>
        <textarea
          className="report-input"
          rows={4}
          placeholder="Describe what you see — e.g. 'Large pothole in left lane near Remera junction'"
          value={description}
          onChange={e => setDesc(e.target.value)}
        />

        {error && (
          <div style={{ background: 'var(--red-dim)', color: 'var(--red)', padding: '10px 14px', borderRadius: 10, fontSize: 13, marginBottom: 12 }}>
            {error}
          </div>
        )}

        <div style={{ background: 'rgba(14,196,195,.08)', border: '1px solid rgba(14,196,195,.15)', borderRadius: 10, padding: '11px 14px', fontSize: 12, color: 'var(--text-dim)', marginBottom: 16 }}>
          📍 Your current GPS location will be attached to this report. Reports are reviewed by traffic authorities before being shown publicly.
        </div>

        <button className="submit-btn" onClick={handleSubmit} disabled={loading || !type}>
          {loading ? 'Submitting…' : 'Submit report'}
        </button>
      </div>
    </div>
  )
}
