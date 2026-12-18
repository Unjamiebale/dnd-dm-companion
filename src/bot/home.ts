import { useEffect, useState } from 'react'

/**
 * The home server (public/home-server/dm-home-server.mjs) serves this app over plain http from the
 * computer that runs the AI, and passes /v1 on to it. iPhones only allow http:// AI calls from an http
 * page, so this is how an iPhone reaches Ollama without https.
 */
export interface HomeServer {
  /** Where the app should send AI calls: this page's own address. */
  url: string
}

let found: Promise<HomeServer | null> | null = null

export function findHomeServer(): Promise<HomeServer | null> {
  if (typeof location === 'undefined' || location.protocol !== 'http:') return Promise.resolve(null)
  found ??= fetch('/home-server.json', { cache: 'no-store' })
    .then(async (r) => (r.ok && (await r.json()).app === 'dm-companion-home' ? { url: location.origin } : null))
    .catch(() => null)
  return found
}

export function useHomeServer(): HomeServer | null {
  const [home, setHome] = useState<HomeServer | null>(null)
  useEffect(() => {
    let live = true
    void findHomeServer().then((h) => live && setHome(h))
    return () => {
      live = false
    }
  }, [])
  return home
}
