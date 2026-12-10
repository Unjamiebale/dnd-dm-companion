import { useSyncExternalStore } from 'react'
import { type Kind, isKind } from './data/types'

export type Route =
  | { name: 'home' }
  | { name: 'backup' }
  | { name: 'campaignNew' }
  | { name: 'campaign'; cid: string }
  | { name: 'campaignEdit'; cid: string }
  | { name: 'list'; cid: string; kind: Kind }
  | { name: 'entityNew'; cid: string; kind: Kind }
  | { name: 'entity'; cid: string; kind: Kind; id: string }
  | { name: 'entityEdit'; cid: string; kind: Kind; id: string }

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  if (parts[0] === 'backup') return { name: 'backup' }
  if (parts[0] !== 'c' || !parts[1]) return { name: 'home' }
  const cid = parts[1]
  if (cid === 'new') return { name: 'campaignNew' }
  if (parts.length === 2) return { name: 'campaign', cid }
  if (parts[2] === 'edit' && parts.length === 3) return { name: 'campaignEdit', cid }
  const kind = parts[2]
  if (!isKind(kind)) return { name: 'campaign', cid }
  if (parts.length === 3) return { name: 'list', cid, kind }
  if (parts[3] === 'new') return { name: 'entityNew', cid, kind }
  if (parts[4] === 'edit') return { name: 'entityEdit', cid, kind, id: parts[3] }
  return { name: 'entity', cid, kind, id: parts[3] }
}

const enc = encodeURIComponent

export function href(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/'
    case 'backup':
      return '#/backup'
    case 'campaignNew':
      return '#/c/new'
    case 'campaign':
      return `#/c/${enc(route.cid)}`
    case 'campaignEdit':
      return `#/c/${enc(route.cid)}/edit`
    case 'list':
      return `#/c/${enc(route.cid)}/${route.kind}`
    case 'entityNew':
      return `#/c/${enc(route.cid)}/${route.kind}/new`
    case 'entity':
      return `#/c/${enc(route.cid)}/${route.kind}/${enc(route.id)}`
    case 'entityEdit':
      return `#/c/${enc(route.cid)}/${route.kind}/${enc(route.id)}/edit`
  }
}

/** Where the on-screen back button goes from each screen. */
export function parentRoute(route: Route): Route | null {
  switch (route.name) {
    case 'home':
      return null
    case 'backup':
    case 'campaignNew':
    case 'campaign':
      return { name: 'home' }
    case 'campaignEdit':
    case 'list':
      return { name: 'campaign', cid: route.cid }
    case 'entityNew':
    case 'entity':
      return { name: 'list', cid: route.cid, kind: route.kind }
    case 'entityEdit':
      return { name: 'entity', cid: route.cid, kind: route.kind, id: route.id }
  }
}

export function navigate(route: Route, opts: { replace?: boolean } = {}): void {
  const target = href(route)
  if (opts.replace) {
    history.replaceState(null, '', target)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    location.hash = target
  }
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(
    (l) => {
      window.addEventListener('hashchange', l)
      return () => window.removeEventListener('hashchange', l)
    },
    () => location.hash,
  )
  return parseRoute(hash)
}
