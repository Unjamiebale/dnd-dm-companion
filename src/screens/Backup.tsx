import { useRef, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { BackupError, type Backup as BackupData, parseBackup } from '../data/backup'
import { exportBackup, lastBackupAt } from '../data/backupFile'
import { getLog, setLog } from '../bot/store'
import { importCampaigns, useStore } from '../data/store'
import { timeAgo } from '../format'
import { errorText } from './common'

type Message = { kind: 'ok' | 'error'; text: string } | null

export function Backup() {
  const { campaigns, entities } = useStore()
  const [message, setMessage] = useState<Message>(null)
  const [pending, setPending] = useState<BackupData | null>(null)
  const [busy, setBusy] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const last = lastBackupAt()
  const stories = campaigns.filter((c) => getLog(c.id).entries.length > 0).length

  async function onExport() {
    setMessage(null)
    setBusy(true)
    try {
      const saved = await exportBackup(campaigns, entities)
      if (saved) setMessage({ kind: 'ok', text: 'Backup saved.' })
    } catch (err) {
      setMessage({ kind: 'error', text: `Could not save the backup: ${errorText(err)}` })
    } finally {
      setBusy(false)
    }
  }

  async function onPick(file: File | undefined) {
    setMessage(null)
    setPending(null)
    if (!file) return
    try {
      setPending(parseBackup(await file.text()))
    } catch (err) {
      setMessage({ kind: 'error', text: err instanceof BackupError ? err.message : `Could not read the file: ${errorText(err)}` })
    } finally {
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  async function onRestore() {
    if (!pending) return
    setBusy(true)
    try {
      await importCampaigns(pending.campaigns, pending.entities)
      for (const [cid, log] of Object.entries(pending.botLogs ?? {})) setLog(cid, log)
      const n = pending.campaigns.length
      setMessage({ kind: 'ok', text: `Restored ${n} campaign${n === 1 ? '' : 's'}.` })
      setPending(null)
    } catch (err) {
      setMessage({ kind: 'error', text: `Restore failed, nothing was changed: ${errorText(err)}` })
    } finally {
      setBusy(false)
    }
  }

  const existing = new Set(campaigns.map((c) => c.id))

  return (
    <>
      <TopBar back={{ name: 'home' }} title="Backup" />
      <main className="page">
        <p className="lead">
          Everything is saved only on this phone. Save a backup file now and then (to Files, iCloud Drive or AirDrop)
          so a lost phone or cleared Safari data doesn't lose your campaigns.
        </p>

        <section className="card">
          <h2>Save a backup</h2>
          <p className="muted">
            {campaigns.length} campaign{campaigns.length === 1 ? '' : 's'}, {entities.length} entr
            {entities.length === 1 ? 'y' : 'ies'}
            {stories > 0 && `, ${stories} Bot DM stor${stories === 1 ? 'y' : 'ies'}`}. {last ? `Last backup ${timeAgo(last)}.` : 'No backup saved yet.'}
          </p>
          <button className="btn" disabled={busy || campaigns.length === 0} onClick={onExport}>
            💾 Save backup file
          </button>
        </section>

        <section className="card">
          <h2>Restore from a backup</h2>
          <p className="muted">Pick a backup file. You'll see what's in it before anything changes.</p>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="visually-hidden"
            id="restore-file"
            onChange={(e) => onPick(e.target.files?.[0])}
          />
          <label className="btn secondary" htmlFor="restore-file">
            📂 Choose backup file
          </label>

          {pending && (
            <div className="confirm">
              <p>
                This backup{pending.exportedAt && ` from ${new Date(pending.exportedAt).toLocaleString()}`} contains:
              </p>
              <ul>
                {pending.campaigns.map((c) => (
                  <li key={c.id}>
                    <strong>{c.name}</strong>
                    {pending.botLogs?.[c.id] && <span className="muted"> · with its Bot DM story</span>}
                    {existing.has(c.id) && <span className="warn"> — will replace the copy on this phone</span>}
                  </li>
                ))}
              </ul>
              <p className="muted">Other campaigns on this phone are left alone.</p>
              <div className="actions">
                <button className="btn" disabled={busy} onClick={onRestore}>
                  Restore
                </button>
                <button className="btn secondary" disabled={busy} onClick={() => setPending(null)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>

        {message && (
          <p className={message.kind === 'ok' ? 'notice ok' : 'notice error'} role="status">
            {message.text}
          </p>
        )}
      </main>
    </>
  )
}
