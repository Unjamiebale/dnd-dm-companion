import { getLog } from '../bot/store'
import { backupFileName, makeBackup } from './backup'
import type { Campaign, Entity } from './types'

const LAST_BACKUP_KEY = 'dmc.lastBackupAt'

export function lastBackupAt(): number | null {
  const v = Number(localStorage.getItem(LAST_BACKUP_KEY))
  return Number.isFinite(v) && v > 0 ? v : null
}

/**
 * Save a backup file. On iPhone this opens the share sheet ("Save to Files", AirDrop, …);
 * elsewhere it downloads the file. Returns false if the DM cancelled the share sheet.
 */
export async function exportBackup(campaigns: Campaign[], entities: Entity[]): Promise<boolean> {
  const now = new Date()
  const logs = Object.fromEntries(campaigns.map((c) => [c.id, getLog(c.id)]))
  const json = JSON.stringify(makeBackup(campaigns, entities, now, logs), null, 2)
  const file = new File([json], backupFileName(now), { type: 'application/json' })

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'DM Companion backup' })
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return false
      throw err
    }
  } else {
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }
  localStorage.setItem(LAST_BACKUP_KEY, String(now.getTime()))
  return true
}

/** Ask the browser not to clear app data when the phone runs low on space. */
export async function requestPersistence(): Promise<boolean | null> {
  if (!navigator.storage?.persist) return null
  try {
    return (await navigator.storage.persisted()) || (await navigator.storage.persist())
  } catch {
    return null
  }
}
