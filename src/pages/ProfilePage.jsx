import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { login as apiLogin, logout as apiLogout, register as apiRegister } from '../api/client.js'
import { User, Globe, Car, Bell, Moon, Wifi, Eye, LogOut, LogIn } from 'lucide-react'

function Toggle({ value, onChange }) {
  return (
    <div className={`toggle${value ? ' on' : ''}`} onClick={() => onChange(!value)}>
      <div className="toggle-thumb" />
    </div>
  )
}

function AuthForm({ onLoggedIn }) {
  const [mode, setMode] = useState('login')  // 'login' | 'signup'
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'signup') {
        if (!fullName.trim()) {
          setError('Please enter your name.')
          setLoading(false)
          return
        }
        await apiRegister({ email, password, full_name: fullName })
      }
      await apiLogin(email, password)
      onLoggedIn()
    } catch (err) {
      setError(err.message || (mode === 'signup' ? 'Could not create account' : 'Login failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 14, background: 'rgba(255,255,255,.04)', borderRadius: 10, padding: 3 }}>
        <button
          type="button"
          onClick={() => { setMode('login'); setError('') }}
          style={{
            flex: 1, padding: '8px 0', borderRadius: 8, fontSize: 13, fontWeight: 600,
            background: mode === 'login' ? 'var(--teal)' : 'transparent',
            color: mode === 'login' ? 'var(--navy)' : 'var(--text-dim)',
          }}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => { setMode('signup'); setError('') }}
          style={{
            flex: 1, padding: '8px 0', borderRadius: 8, fontSize: 13, fontWeight: 600,
            background: mode === 'signup' ? 'var(--teal)' : 'transparent',
            color: mode === 'signup' ? 'var(--navy)' : 'var(--text-dim)',
          }}
        >
          Create account
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {error && (
          <div style={{ background: 'var(--red-dim)', color: 'var(--red)', padding: '9px 12px', borderRadius: 8, fontSize: 12 }}>
            {error}
          </div>
        )}

        {mode === 'signup' && (
          <input
            className="report-input"
            style={{ marginBottom: 0 }}
            type="text"
            placeholder="Full name"
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            required
          />
        )}
        <input
          className="report-input"
          style={{ marginBottom: 0 }}
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input
          className="report-input"
          style={{ marginBottom: 0 }}
          type="password"
          placeholder={mode === 'signup' ? 'Create a password' : 'Password'}
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button className="submit-btn" type="submit" disabled={loading}>
          {loading
            ? (mode === 'signup' ? 'Creating account…' : 'Signing in…')
            : (mode === 'signup' ? 'Create account & continue' : 'Sign in')}
        </button>
      </form>

      {mode === 'signup' && (
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10, textAlign: 'center' }}>
          Anyone can join as a driver — no approval needed. Authority accounts are issued separately by RTDA.
        </div>
      )}
    </div>
  )
}

export default function ProfilePage() {
  const { prefs, updatePrefs, user, setUser } = useApp()

  const notif = prefs?.notifications || {}
  const vehicleLabel = { car: '🚗 Car', motorcycle: '🏍️ Motorcycle', minibus: '🚐 Matatu', truck: '🚛 Truck', other: '📍 Other' }

  function setLang(lang) { updatePrefs({ language: lang }) }
  function setVehicle(v) { updatePrefs({ vehicleType: v }) }
  function toggleNotif(key) {
    updatePrefs({ notifications: { ...notif, [key]: !notif[key] } })
  }

  function handleLoggedIn() {
    const token = localStorage.getItem('st_driver_token')
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setUser({ id: payload.sub, role: payload.role })
      } catch {}
    }
  }

  function handleLogout() {
    apiLogout()
    setUser(null)
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Profile</h1>
        <p>Your preferences and settings</p>
      </div>

      {/* Identity */}
      <div className="section">
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
            <div className="profile-avatar"><User size={28} /></div>
            <div style={{ flex: 1 }}>
              <div className="profile-name">Signed in</div>
              <div className="profile-email">Driver #{user.id}</div>
            </div>
            <button
              onClick={handleLogout}
              style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-dim)', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 10 }}
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
              <div className="profile-avatar"><User size={28} /></div>
              <div>
                <div className="profile-name">Guest driver</div>
                <div className="profile-email">Join to report hazards & save preferences</div>
              </div>
            </div>
            <AuthForm onLoggedIn={handleLoggedIn} />
          </div>
        )}
      </div>

      {/* Language */}
      <div className="section" style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
        <div className="section-title">Language</div>
        <div className="option-grid" style={{ marginBottom: 0 }}>
          {[{ v: 'en', l: 'English', e: '🇬🇧' }, { v: 'rw', l: 'Kinyarwanda', e: '🇷🇼' }].map(l => (
            <button
              key={l.v}
              className={`option-btn${prefs?.language === l.v ? ' selected' : ''}`}
              onClick={() => setLang(l.v)}
            >
              <div className="option-icon">{l.e}</div>
              {l.l}
            </button>
          ))}
        </div>
      </div>

      {/* Vehicle type */}
      <div className="section" style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
        <div className="section-title">Vehicle type</div>
        <div className="option-grid">
          {[
            { v: 'car', l: 'Car', e: '🚗' },
            { v: 'motorcycle', l: 'Moto', e: '🏍️' },
            { v: 'minibus', l: 'Matatu', e: '🚐' },
            { v: 'truck', l: 'Truck', e: '🚛' },
          ].map(v => (
            <button
              key={v.v}
              className={`option-btn${prefs?.vehicleType === v.v ? ' selected' : ''}`}
              onClick={() => setVehicle(v.v)}
            >
              <div className="option-icon">{v.e}</div>
              {v.l}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications */}
      <div className="section" style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
        <div className="section-title">Notifications</div>
        {[
          { key: 'closures',      label: 'Road closures',      sub: 'Instant alert when a road closes ahead' },
          { key: 'congestion',    label: 'Heavy congestion',   sub: 'Warned before you reach a slowdown' },
          { key: 'announcements', label: 'Authority notices',  sub: 'Official broadcasts from RTDA' },
          { key: 'emergency',     label: 'Emergency vehicles', sub: 'Alert when an emergency route is active' },
        ].map(n => (
          <div key={n.key} className="pref-row">
            <div className="pref-label">
              <div>{n.label}</div>
              <div className="pref-sub">{n.sub}</div>
            </div>
            <Toggle value={!!notif[n.key]} onChange={() => toggleNotif(n.key)} />
          </div>
        ))}
      </div>

      {/* Display */}
      <div className="section" style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
        <div className="section-title">Display</div>
        <div className="pref-row">
          <div className="pref-label">
            <div>Night mode</div>
            <div className="pref-sub">Dark map tiles — activates at sunset</div>
          </div>
          <Toggle value={!!prefs?.nightMode} onChange={v => updatePrefs({ nightMode: v })} />
        </div>
        <div className="pref-row">
          <div className="pref-label">
            <div>Low-data mode</div>
            <div className="pref-sub">Reduces map refresh to every 60 seconds</div>
          </div>
          <Toggle value={!!prefs?.lowData} onChange={v => updatePrefs({ lowData: v })} />
        </div>
        <div className="pref-row">
          <div className="pref-label">
            <div>Accessibility mode</div>
            <div className="pref-sub">High-contrast map and larger text</div>
          </div>
          <Toggle value={!!prefs?.accessibility} onChange={v => updatePrefs({ accessibility: v })} />
        </div>
      </div>

      {/* App info */}
      <div className="section" style={{ borderTop: '1px solid var(--border)', paddingTop: 16, paddingBottom: 40 }}>
        <div className="section-title">App</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.8 }}>
          <div>SmartTraffic RW — Driver App</div>
          <div>Version 1.0.0 — Sprint 3</div>
          <div style={{ marginTop: 8 }}>
            Data refreshes every {prefs?.lowData ? '60' : '12'} seconds from the live backend.
          </div>
        </div>
      </div>
    </div>
  )
}
