import { useEffect, useState } from 'react'
import { LockProvider, useLock } from './lock/LockContext'
import { LockScreen } from './lock/LockScreen'
import { FirstRun } from './screens/FirstRun'
import { Settings } from './screens/Settings'

type View = 'home' | 'player' | 'dm' | 'settings'
const LOCKED_VIEWS: View[] = ['dm', 'settings']

function isInstalled() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // iOS Safari sets this when launched from the home screen
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  return online
}

export default function App() {
  return (
    <LockProvider>
      <Shell />
    </LockProvider>
  )
}

function Shell() {
  const { config, unlocked, lock } = useLock()
  const [view, setView] = useState<View>('home')
  const [onboarding, setOnboarding] = useState(false)
  const online = useOnline()

  if (!config || onboarding) {
    return (
      <FirstRun
        onStart={() => setOnboarding(true)}
        onFinish={() => {
          setOnboarding(false)
          setView('home')
        }}
      />
    )
  }

  if (LOCKED_VIEWS.includes(view) && !unlocked) return <LockScreen onCancel={() => setView('player')} />

  if (view === 'settings') return <Settings onBack={() => setView('dm')} />

  if (view === 'player') {
    return (
      <main className="screen">
        <header className="bar">
          <button type="button" className="link" onClick={() => setView('home')}>
            ‹ Home
          </button>
          <h1>Player view</h1>
          <span />
        </header>
        <section className="panel">
          <p>Open to everyone at the table.</p>
          <p className="muted">Dice and the party sheet will live here in later stages.</p>
        </section>
      </main>
    )
  }

  if (view === 'dm') {
    return (
      <main className="screen">
        <header className="bar">
          <button type="button" className="link" onClick={() => setView('home')}>
            ‹ Home
          </button>
          <h1>DM screens</h1>
          <button
            type="button"
            className="link"
            onClick={() => {
              lock()
              setView('player')
            }}
          >
            🔒 Lock
          </button>
        </header>
        <section className="panel">
          <p>Only you can see this.</p>
          <p className="muted">Campaigns, secret notes, monsters and adventure spoilers arrive in Stage 2 onwards.</p>
        </section>
        <button type="button" className="btn wide" onClick={() => setView('settings')}>
          ⚙️ Settings
        </button>
      </main>
    )
  }

  return (
    <main className="home">
      <img className="logo" src={`${import.meta.env.BASE_URL}icon.svg`} alt="" />
      <h1>DM Companion</h1>
      <p className="tagline">Your table-side assistant for D&amp;D.</p>

      <div className="cards">
        <button type="button" className="card" onClick={() => setView('player')}>
          <span className="card-title">🎲 Player view</span>
          <span className="muted small">Open to everyone</span>
        </button>
        <button type="button" className="card" onClick={() => setView('dm')}>
          <span className="card-title">{unlocked ? '🔓' : '🔒'} DM screens</span>
          <span className="muted small">{unlocked ? 'Unlocked' : 'PIN or Touch ID'}</span>
        </button>
      </div>

      <ul className="status">
        {!isInstalled() && <li>📱 Open in Safari → Share → Add to Home Screen</li>}
        {!online && <li>🛡️ Offline. Still working</li>}
      </ul>

      <p className="version">Stage 1 · v{__APP_VERSION__}</p>
    </main>
  )
}
