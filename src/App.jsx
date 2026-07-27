import { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext.jsx'
import Onboarding from './pages/Onboarding.jsx'
import MapPage    from './pages/MapPage.jsx'
import AlertsPage from './pages/AlertsPage.jsx'
import ReportPage from './pages/ReportPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import BottomNav  from './components/BottomNav.jsx'

function AppShell() {
  const { onboarded, loading, alerts } = useApp()
  const [tab, setTab] = useState('map')

  if (!onboarded) return <Onboarding />

  return (
    <div className="app">
      {/* Map always renders (keeps map state alive); other pages layer on top */}
      <MapPage activeTab={tab} />

      {/* Non-map pages render over the map */}
      {tab === 'alerts'  && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 'var(--bottom-h)', zIndex: 450, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}><AlertsPage /></div>}
      {tab === 'report'  && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 'var(--bottom-h)', zIndex: 450, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}><ReportPage /></div>}
      {tab === 'profile' && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 'var(--bottom-h)', zIndex: 450, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}><ProfilePage /></div>}

      <BottomNav active={tab} onChange={setTab} alertCount={alerts.length} />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  )
}
