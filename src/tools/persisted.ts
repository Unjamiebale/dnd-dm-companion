import { useSyncExternalStore } from 'react'

/** A small value store kept in localStorage, so it survives iOS closing the app. */
export function persisted<T>(key: string, initial: T, revive: (raw: unknown) => T | null = (raw) => raw as T) {
  let value: T = initial
  try {
    const raw = localStorage.getItem(key)
    if (raw) value = revive(JSON.parse(raw)) ?? initial
  } catch {
    /* bad or missing saved value: start fresh */
  }
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next: T) {
      value = next
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        /* storage full or blocked: keep working in memory */
      }
      for (const l of listeners) l()
    },
    /** Run `l` after every change; returns a function that stops it. */
    subscribe(l: () => void): () => void {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    use(): T {
      return useSyncExternalStore(
        (l) => {
          listeners.add(l)
          return () => listeners.delete(l)
        },
        () => value,
      )
    },
  }
}
