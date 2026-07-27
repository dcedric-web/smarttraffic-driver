import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { getLiveMap } from '../api/client.js'

const AppCtx = createContext(null)

// Default Kigali centre
export const KIGALI = { lat: -1.9441, lng: 30.0619 }
const REFRESH_MS = 12000  // 12-second live refresh

export function AppProvider({ children }) {
  const [mapData,   setMapData]   = useState(null)   // { roads, active_incidents, active_announcements }
  const [alerts,    setAlerts]    = useState([])      // dismissed-aware alert queue
  const [dismissed, setDismissed] = useState(new Set())
  const [loading,   setLoading]   = useState(true)
  const [lastFetch, setLastFetch] = useState(null)

  // Onboarding state
  const [onboarded, setOnboarded] = useState(() => !!localStorage.getItem('st_onboarded'))
  const [prefs, setPrefs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('st_prefs')) || {} } catch { return {} }
  })

  // User session
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('st_driver_token')
    if (!token) return null
    try { const p = JSON.parse(atob(token.split('.')[1])); return { id: p.sub, role: p.role } } catch { return null }
  })

  const fetchMap = useCallback(async () => {
    try {
      const data = await getLiveMap()
      setMapData(data)
      setLastFetch(new Date())

      // Build alert queue from announcements + critical incidents
      const newAlerts = []
      data.active_announcements?.forEach(a => {
        if (!dismissed.has(`ann-${a.id}`)) {
          newAlerts.push({ id: `ann-${a.id}`, type: a.severity, title: a.body_en, body: a.body_rw || null, source: 'authority' })
        }
      })
      data.active_incidents?.filter(i => i.severity === 'critical').forEach(i => {
        if (!dismissed.has(`inc-${i.id}`)) {
          newAlerts.push({ id: `inc-${i.id}`, type: 'critical', title: i.title_en, body: null, source: 'incident' })
        }
      })
      setAlerts(newAlerts.slice(0, 2)) // show max 2 at once
    } catch (e) {
      console.error('Map fetch failed:', e.message)
    } finally {
      setLoading(false)
    }
  }, [dismissed])

  useEffect(() => {
    fetchMap()
    const t = setInterval(fetchMap, REFRESH_MS)
    return () => clearInterval(t)
  }, [fetchMap])

  function dismissAlert(id) {
    setDismissed(prev => new Set([...prev, id]))
    setAlerts(prev => prev.filter(a => a.id !== id))
  }

  function completeOnboarding(newPrefs) {
    localStorage.setItem('st_onboarded', '1')
    localStorage.setItem('st_prefs', JSON.stringify(newPrefs))
    setPrefs(newPrefs)
    setOnboarded(true)
  }

  function updatePrefs(updates) {
    const merged = { ...prefs, ...updates }
    localStorage.setItem('st_prefs', JSON.stringify(merged))
    setPrefs(merged)
  }

  return (
    <AppCtx.Provider value={{
      mapData, loading, lastFetch, fetchMap,
      alerts, dismissAlert,
      onboarded, completeOnboarding,
      prefs, updatePrefs,
      user, setUser,
    }}>
      {children}
    </AppCtx.Provider>
  )
}

export const useApp = () => useContext(AppCtx)
