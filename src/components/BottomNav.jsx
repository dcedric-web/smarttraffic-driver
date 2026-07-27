import { Map, Bell, Flag, User } from 'lucide-react'

const TABS = [
  { id: 'map',     label: 'Map',     Icon: Map },
  { id: 'alerts',  label: 'Alerts',  Icon: Bell },
  { id: 'report',  label: 'Report',  Icon: Flag },
  { id: 'profile', label: 'Profile', Icon: User },
]

export default function BottomNav({ active, onChange, alertCount = 0 }) {
  return (
    <nav className="bottom-nav">
      {TABS.map(({ id, label, Icon }) => (
        <button
          key={id}
          className={`nav-btn${active === id ? ' active' : ''}`}
          onClick={() => onChange(id)}
        >
          <div style={{ position: 'relative' }}>
            <Icon />
            {id === 'alerts' && alertCount > 0 && (
              <div style={{
                position: 'absolute', top: -4, right: -4,
                width: 14, height: 14, borderRadius: 7,
                background: 'var(--red)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 9, fontWeight: 700,
              }}>
                {alertCount > 9 ? '9+' : alertCount}
              </div>
            )}
          </div>
          {label}
        </button>
      ))}
    </nav>
  )
}
