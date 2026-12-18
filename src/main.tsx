import './polyfills'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { requestPersistence } from './data/backupFile'
import { load } from './data/store'
import { watchFights } from './tools/combatActions'

void load()
watchFights()
void requestPersistence()
window.addEventListener('hashchange', () => window.scrollTo(0, 0))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
