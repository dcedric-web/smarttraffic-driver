import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Search, Navigation, Locate, X, AlertTriangle, Megaphone, Star, Shield, Clock } from 'lucide-react'
import { useApp, KIGALI } from '../context/AppContext.jsx'
import { roadColour } from '../utils/routing.js'
import { calculateRoute } from '../api/client.js'

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function incidentIcon(severity) {
  const colour = severity === 'critical' ? '#EF4444' : '#F59E0B'
  return L.divIcon({
    className: '',
    html: `<div style="width:18px;height:18px;background:${colour};border-radius:50%;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4)"></div>`,
    iconSize: [18, 18], iconAnchor: [9, 9],
  })
}

function Recentre({ centre }) {
  const map = useMap()
  useEffect(() => { if (centre) map.flyTo([centre.lat, centre.lng], 14, { duration: 1.2 }) }, [centre])
  return null
}

const ROUTE_ICONS = { ai: Star, safe: Shield, alt: Clock }

export default function MapPage() {
  const { mapData, alerts, dismissAlert, prefs } = useApp()
  const [destination, setDestination] = useState('')
  const [routes, setRoutes]           = useState([])
  const [selectedRoute, setSelected]  = useState(null)
  const [sheetOpen, setSheetOpen]     = useState(false)
  const [centre, setCentre]           = useState(null)
  const [userPos, setUserPos]         = useState(null)
  const [routeLoading, setRouteLoading] = useState(false)
  const [routeError, setRouteError]   = useState('')
  const [closedRoads, setClosedRoads] = useState([])
  const debounceRef = useRef(null)

  async function fetchRoutes(dest) {
    if (!dest.trim() || dest.trim().length < 3) {
      setRoutes([]); setSheetOpen(false); return
    }
    setRouteLoading(true); setRouteError('')
    try {
      const origin = userPos || KIGALI
      // Simulate destination offset until geocoding is added in Sprint 6
      const seed = dest.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
      const destLat = origin.lat + ((seed % 40 - 20) / 1000)
      const destLng = origin.lng + ((seed % 30 - 15) / 1000)

      const result = await calculateRoute({
        origin_lat: origin.lat, origin_lng: origin.lng,
        dest_lat: destLat, dest_lng: destLng,
        vehicle_type: prefs?.vehicleType || 'car',
        destination_name: dest,
      })
      setRoutes(result.routes || [])
      setClosedRoads(result.closed_roads_avoided || [])
      setSelected(result.routes?.[0]?.tag || null)
      setSheetOpen(true)
    } catch (err) {
      // Fallback to client-side estimate
      try {
        const { generateRoutes } = await import('../utils/routing.js')
        const r = generateRoutes(mapData?.roads || [], dest, prefs?.vehicleType || 'car')
        setRoutes(r); setSelected(r[0]?.tag || null); setSheetOpen(r.length > 0)
        if (r.length === 0) setRouteError('No routes found. Add roads in the Authority Portal first.')
      } catch {
        setRouteError('Could not calculate route. Make sure the backend is running.')
      }
    } finally { setRouteLoading(false) }
  }

  useEffect(() => {
    clearTimeout(debounceRef.current)
    if (destination.trim().length > 2) {
      debounceRef.current = setTimeout(() => fetchRoutes(destination), 700)
    } else { setRoutes([]); setSheetOpen(false) }
    return () => clearTimeout(debounceRef.current)
  }, [destination, prefs?.vehicleType])

  function handleLocate() {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      pos => { const p = { lat: pos.coords.latitude, lng: pos.coords.longitude }; setUserPos(p); setCentre(p) },
      () => setCentre(KIGALI)
    )
  }

  function clearSearch() { setDestination(''); setRoutes([]); setSheetOpen(false); setRouteError('') }

  const roadLines = mapData?.roads?.map(road => ({
    id: road.id,
    pts: [[road.start_lat, road.start_lng],[road.end_lat, road.end_lng]],
    colour: roadColour(road),
    weight: road.current_status?.status === 'closed' ? 5 : 3,
    dashArray: road.current_status?.status === 'closed' ? '6 4' : null,
    name: road.name_en,
    status: road.current_status?.status || 'open',
  })) || []

  const incidents = mapData?.active_incidents || []
  const selectedRouteData = routes.find(r => r.tag === selectedRoute)

  return (
    <>
      {/* Top bar */}
      <div className="topbar">
        <div className="topbar-inner">
          <div className="topbar-logo">
            <div className="topbar-logo-dot">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0A1628" strokeWidth="2.5">
                <path d="M9.5 2A2.5 2.5 0 0112 4.5v15a2.5 2.5 0 01-5 0v-15A2.5 2.5 0 019.5 2z"/>
                <path d="M14.5 2A2.5 2.5 0 0117 4.5v15a2.5 2.5 0 01-5 0v-15A2.5 2.5 0 0114.5 2z"/>
              </svg>
            </div>
            SmartTraffic <span>RW</span>
          </div>
          <div className="topbar-badge"><div className="live-dot" />Live</div>
        </div>
        <form onSubmit={e => { e.preventDefault(); fetchRoutes(destination) }}>
          <div className="search-bar">
            <Search size={16} />
            <input
              value={destination}
              onChange={e => setDestination(e.target.value)}
              placeholder="Where are you going?"
            />
            {destination && (
              <button type="button" onClick={clearSearch} style={{ color: 'rgba(255,255,255,.4)', display: 'flex' }}>
                <X size={16} />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Map */}
      <div className="map-wrap">
        <MapContainer center={[KIGALI.lat, KIGALI.lng]} zoom={13} zoomControl={false}
          style={{ height: '100%', width: '100%' }} attributionControl={false}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {centre && <Recentre centre={centre} />}

          {roadLines.map(r => (
            <Polyline key={r.id} positions={r.pts}
              pathOptions={{ color: r.colour, weight: r.weight, dashArray: r.dashArray, opacity: 0.85 }}>
              <Popup>
                <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 13 }}>
                  <strong>{r.name}</strong><br />
                  Status: <span style={{ color: r.colour, textTransform: 'capitalize' }}>{r.status}</span>
                </div>
              </Popup>
            </Polyline>
          ))}

          {incidents.map(inc => inc.lat && inc.lng && (
            <Marker key={inc.id} position={[inc.lat, inc.lng]} icon={incidentIcon(inc.severity)}>
              <Popup>
                <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 13 }}>
                  <strong>{inc.title_en}</strong><br />
                  <span style={{ textTransform: 'capitalize' }}>{inc.incident_type?.replace('_', ' ')} · {inc.status}</span>
                </div>
              </Popup>
            </Marker>
          ))}

          {userPos && <Marker position={[userPos.lat, userPos.lng]}><Popup>Your location</Popup></Marker>}
        </MapContainer>

        {/* Recenter */}
        <button className="map-recenter" onClick={handleLocate}><Locate size={18} /></button>

        {/* Legend */}
        <div className="map-legend">
          {[{colour:'#22C55E',label:'Open'},{colour:'#F59E0B',label:'Partial/Hazard'},{colour:'#EF4444',label:'Closed'}].map(l => (
            <div key={l.label} className="legend-row">
              <div className="legend-line" style={{ background: l.colour }} />{l.label}
            </div>
          ))}
        </div>

        {/* Alert banners */}
        {alerts.length > 0 && (
          <div className="alert-banner-wrap">
            {alerts.map(alert => (
              <div key={alert.id} className={`alert-banner alert-${alert.type === 'critical' ? 'critical' : alert.type === 'warning' ? 'warning' : 'info'}`}>
                <div className="alert-icon">
                  {alert.source === 'authority'
                    ? <Megaphone size={16} color={alert.type === 'critical' ? 'var(--red)' : 'var(--amber)'} />
                    : <AlertTriangle size={16} color="var(--red)" />}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="alert-title">{alert.title}</div>
                  {alert.body && <div className="alert-body">{alert.body}</div>}
                </div>
                <button className="alert-close" onClick={() => dismissAlert(alert.id)}><X size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Route sheet */}
      <div className={`route-sheet${sheetOpen ? '' : ' hidden'}`}>
        <div className="sheet-handle" />
        <div className="sheet-inner">
          {routeLoading ? (
            <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 0', color:'var(--text-dim)', fontSize:13 }}>
              <div style={{ width:18, height:18, border:'2px solid var(--border)', borderTopColor:'var(--teal)', borderRadius:'50%', animation:'spin .7s linear infinite' }} />
              Calculating best route via live road conditions…
            </div>
          ) : routeError ? (
            <div style={{ padding:'12px 0', color:'var(--amber)', fontSize:13 }}>⚠️ {routeError}</div>
          ) : routes.length > 0 ? (
            <>
              <div className="sheet-title">
                {closedRoads.length > 0
                  ? `⚠️ ${closedRoads.length} road(s) closed — ${routes.length} alternative routes found`
                  : `${routes.length} routes to ${destination}`}
              </div>

              {closedRoads.length > 0 && (
                <div style={{ fontSize:11, color:'var(--red)', marginBottom:10, padding:'6px 10px', background:'var(--red-dim)', borderRadius:8 }}>
                  Avoiding: {closedRoads.join(', ')}
                </div>
              )}

              {routes.map(route => {
                const Icon = ROUTE_ICONS[route.tag] || Star
                const isSelected = selectedRoute === route.tag
                return (
                  <div key={route.tag} className={`route-card${isSelected ? ' selected' : ''}`} onClick={() => setSelected(route.tag)}>
                    <div className={`route-icon ri-${route.tag === 'ai' ? 'teal' : route.tag === 'safe' ? 'green' : 'amber'}`}>
                      <Icon size={16} />
                    </div>
                    <div className="route-info">
                      <div className="route-name">{route.label}</div>
                      <div className="route-meta">{route.notes}</div>
                    </div>
                    <div className="route-time">
                      <div className="route-time-val">{route.minutes} min</div>
                      <div className="route-dist-val">{route.distance_km} km</div>
                    </div>
                    {route.tag === 'ai'   && <span className="route-tag tag-ai">AI PICK</span>}
                    {route.tag === 'safe' && <span className="route-tag tag-safe">SAFEST</span>}
                  </div>
                )
              })}

              {selectedRouteData && (
                <button className="go-btn">
                  <Navigation size={16} />
                  Start — ETA {selectedRouteData.eta}
                </button>
              )}
            </>
          ) : (
            <div style={{ textAlign:'center', padding:'12px 0', color:'var(--text-dim)', fontSize:13 }}>
              Enter a destination above to see route options
            </div>
          )}

          {/* Authority notices */}
          {mapData?.active_announcements?.length > 0 && (
            <div style={{ marginTop:16 }}>
              <div className="sheet-title">Authority notices</div>
              {mapData.active_announcements.slice(0,3).map(a => (
                <div key={a.id} className={`ann-strip ${a.severity}`}>
                  <div className="ann-strip-head">
                    <span className="ann-strip-title">{a.zone || 'City-wide'}</span>
                    <span className={`ann-strip-sev sev-${a.severity}`}>{a.severity}</span>
                  </div>
                  <div className="ann-strip-body">{a.body_en}</div>
                  {a.body_rw && <div className="ann-strip-rw">{a.body_rw}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
