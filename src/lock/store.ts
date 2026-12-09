import type { PinRecord } from './pin'

/** Every key and database this app creates must start with this, so "erase" finds it. */
export const STORAGE_PREFIX = 'dmc.'
const KEY = `${STORAGE_PREFIX}lock.v1`

export type LockConfig = {
  pin: PinRecord
  pinLength: number
  credentialId?: string
  /** 0 = never */
  autoLockMinutes: number
  failedAttempts: number
  lockoutUntil: number
}

export function loadConfig(): LockConfig | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as LockConfig) : null
  } catch {
    return null
  }
}

export function saveConfig(c: LockConfig) {
  localStorage.setItem(KEY, JSON.stringify(c))
}

/** Erases the lock and all DM data stored by this app on this phone. */
export async function wipeAllData() {
  for (const k of Object.keys(localStorage)) if (k.startsWith(STORAGE_PREFIX)) localStorage.removeItem(k)
  if ('databases' in indexedDB) {
    const dbs = await indexedDB.databases()
    await Promise.all(
      dbs
        .filter((d) => d.name?.startsWith(STORAGE_PREFIX))
        .map(
          (d) =>
            new Promise<void>((res) => {
              const r = indexedDB.deleteDatabase(d.name!)
              r.onsuccess = r.onerror = r.onblocked = () => res()
            }),
        ),
    )
  }
}
