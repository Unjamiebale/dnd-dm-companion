import { useSyncExternalStore } from 'react'

/** Whether the phone has a network connection right now. Everything but the AI Bot DM works without one. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    (l) => {
      window.addEventListener('online', l)
      window.addEventListener('offline', l)
      return () => {
        window.removeEventListener('online', l)
        window.removeEventListener('offline', l)
      }
    },
    () => navigator.onLine,
  )
}

/**
 * Whether the app is saved on the phone for offline play. A service worker only becomes active once it has
 * stored every file (app, rules library, adventures), so an active one means the whole app works offline.
 */
export type OfflineState = 'ready' | 'saving' | 'unsupported'

let state: OfflineState = typeof navigator !== 'undefined' && 'serviceWorker' in navigator ? 'saving' : 'unsupported'
const listeners = new Set<() => void>()
if (state === 'saving') {
  void navigator.serviceWorker.ready.then(() => {
    state = 'ready'
    for (const l of listeners) l()
  })
}

export function useOfflineReady(): OfflineState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}
