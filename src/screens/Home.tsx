import { useState } from 'react'
import { useStore } from '../data/store'
import { lastBackupAt } from '../data/backupFile'
import { timeAgo } from '../format'
import { href } from '../router'
import { useOfflineReady } from '../tools/offline'

const REMIND_AFTER_MS = 7 * 24 * 60 * 60 * 1000

export function Home() {
  const { campaigns, entities } = useStore()
  const [now] = useState(() => Date.now())
  const sorted = [...campaigns].sort((a, b) => b.updatedAt - a.updatedAt)
  const last = lastBackupAt()
  const offline = useOfflineReady()
  const newestChange = Math.max(0, ...campaigns.map((c) => c.updatedAt))
  const needsBackup = campaigns.length > 0 && newestChange > (last ?? 0) && now - (last ?? 0) > REMIND_AFTER_MS

  return (
    <main className="page home">
      <header className="brand">
        <img className="logo" src={`${import.meta.env.BASE_URL}icon.svg`} alt="" />
        <div>
          <h1>DM Companion</h1>
          <p className="tagline">Your table-side assistant for D&amp;D.</p>
        </div>
      </header>

      {needsBackup && (
        <a className="banner" href={href({ name: 'backup' })}>
          💾 {last ? `Last backup ${timeAgo(last, now)}.` : 'No backup yet.'} Tap to save one.
        </a>
      )}

      <div className="section-head">
        <h2>Campaigns</h2>
        <a className="btn small" href={href({ name: 'campaignNew' })}>
          + New
        </a>
      </div>

      {sorted.length === 0 ? (
        <div className="empty">
          <p>No campaigns yet.</p>
          <a className="btn" href={href({ name: 'campaignNew' })}>
            Start your first campaign
          </a>
        </div>
      ) : (
        <ul className="list">
          {sorted.map((c) => {
            const count = entities.filter((e) => e.campaignId === c.id).length
            return (
              <li key={c.id}>
                <a className="row" href={href({ name: 'campaign', cid: c.id })}>
                  <span className="row-main">
                    <span className="row-title">{c.name}</span>
                    <span className="row-sub">
                      {count} entr{count === 1 ? 'y' : 'ies'} · changed {timeAgo(c.updatedAt, now)}
                    </span>
                  </span>
                  <span className="chev">›</span>
                </a>
              </li>
            )
          })}
        </ul>
      )}

      <a className="row plain" href={href({ name: 'adventures' })}>
        <span className="row-main">
          <span className="row-title">📖 Premade adventures</span>
          <span className="row-sub">Ready-to-run original adventures with a scene-by-scene guide</span>
        </span>
        <span className="chev">›</span>
      </a>

      <a className="row plain" href={href({ name: 'botSettings' })}>
        <span className="row-main">
          <span className="row-title">🤖 Bot DM settings</span>
          <span className="row-sub">Scripted, Claude AI or a local AI; read-aloud voice</span>
        </span>
        <span className="chev">›</span>
      </a>

      <a className="row plain" href={href({ name: 'backup' })}>
        <span className="row-main">
          <span className="row-title">💾 Backup &amp; restore</span>
        </span>
        <span className="chev">›</span>
      </a>

      {offline !== 'unsupported' && (
        <p className="offline-ready muted">
          {offline === 'ready'
            ? '✓ Ready to play offline: rules, adventures and your campaigns all work without signal.'
            : '⏳ Saving the app for offline play… keep it open for a moment.'}
        </p>
      )}

      <p className="version">
        v{__APP_VERSION__} · <a href={href({ name: 'credits' })}>Credits &amp; licences</a>
      </p>
    </main>
  )
}
