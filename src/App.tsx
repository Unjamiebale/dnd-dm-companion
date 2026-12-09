import { useEffect, useState } from 'react'

function isInstalled() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // iOS Safari sets this when launched from the home screen
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export default function App() {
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

  return (
    <main className="home">
      <img className="logo" src={`${import.meta.env.BASE_URL}icon.svg`} alt="" />
      <h1>DM Companion</h1>
      <p className="tagline">Your table-side assistant for D&amp;D.</p>

      <ul className="status">
        <li>{isInstalled() ? '✅ Running from home screen' : '📱 Open in Safari → Share → Add to Home Screen'}</li>
        <li>{online ? '🌐 Online' : '🛡️ Offline. Still working'}</li>
      </ul>

      <p className="version">Stage 0 · v{__APP_VERSION__}</p>
    </main>
  )
}
