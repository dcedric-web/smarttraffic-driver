import { useApp } from '../context/AppContext.jsx'
import { Megaphone, AlertTriangle, CheckCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

function timeAgo(dt) {
  try { return formatDistanceToNow(new Date(dt), { addSuffix: true }) } catch { return '' }
}

const SEV_COLOUR = { critical: 'var(--red)', warning: 'var(--amber)', info: 'var(--blue)' }
const SEV_DIM    = { critical: 'var(--red-dim)', warning: 'var(--amber-dim)', info: 'rgba(59,130,246,.12)' }

export default function AlertsPage() {
  const { mapData, loading } = useApp()
  const anns = mapData?.active_announcements || []
  const incs = mapData?.active_incidents || []

  if (loading) {
    return (
      <div className="page">
        <div className="page-header"><h1>Alerts</h1></div>
        <div className="loading-screen" style={{ flex: 1, minHeight: 300 }}>
          <div className="spinner" />
          <p>Loading…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Alerts</h1>
        <p>{anns.length + incs.length} active alerts in your area</p>
      </div>

      {/* Authority announcements */}
      <div className="section">
        <div className="section-title">Authority announcements</div>
        {anns.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>
            <CheckCircle size={28} style={{ display: 'block', margin: '0 auto 8px', opacity: .3 }} />
            No active announcements
          </div>
        ) : anns.map(a => (
          <div key={a.id} className="alert-item">
            <div
              className="alert-item-icon"
              style={{ background: SEV_DIM[a.severity], color: SEV_COLOUR[a.severity] }}
            >
              <Megaphone size={16} />
            </div>
            <div className="alert-item-info">
              <div className="alert-item-title">{a.body_en}</div>
              {a.body_rw && <div className="alert-item-body" style={{ fontStyle: 'italic' }}>{a.body_rw}</div>}
              <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11, background: SEV_DIM[a.severity], color: SEV_COLOUR[a.severity], padding: '1px 8px', borderRadius: 10, fontWeight: 600 }}>
                  {a.severity}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.zone || 'City-wide'}</span>
              </div>
            </div>
            <div className="alert-item-time">{timeAgo(a.created_at)}</div>
          </div>
        ))}
      </div>

      {/* Active incidents */}
      <div className="section" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="section-title">Active incidents</div>
        {incs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>
            <CheckCircle size={28} style={{ display: 'block', margin: '0 auto 8px', opacity: .3 }} />
            No active incidents
          </div>
        ) : incs.map(i => (
          <div key={i.id} className="alert-item">
            <div
              className="alert-item-icon"
              style={{ background: i.severity === 'critical' ? 'var(--red-dim)' : 'var(--amber-dim)', color: i.severity === 'critical' ? 'var(--red)' : 'var(--amber)' }}
            >
              <AlertTriangle size={16} />
            </div>
            <div className="alert-item-info">
              <div className="alert-item-title">{i.title_en}</div>
              <div className="alert-item-body" style={{ textTransform: 'capitalize' }}>
                {i.incident_type.replace('_', ' ')} · {i.status}
              </div>
            </div>
            <div className="alert-item-time">{timeAgo(i.reported_at)}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
