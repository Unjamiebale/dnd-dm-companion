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
  | { name: 'dice' }
  | { name: 'combat' }
  | { name: 'combatAdd' }
  | { name: 'ref'; section: RefSection }
  | { name: 'refItem'; section: RefSection; id: string }
  | { name: 'gen'; section: GenSection }
  | { name: 'credits' }
  | { name: 'adventures' }
  | { name: 'adventure'; aid: string }
  | { name: 'run'; cid: string; scene?: string }
  | { name: 'outline'; cid: string }
  | { name: 'bot'; cid: string }
  | { name: 'scan'; cid: string }
  | { name: 'botSettings' }

export const REF_SECTIONS = ['rules', 'ask', 'monsters', 'spells', 'items', 'conditions'] as const
export type RefSection = (typeof REF_SECTIONS)[number]
export const GEN_SECTIONS = ['names', 'character', 'monster', 'loot'] as const
export type GenSection = (typeof GEN_SECTIONS)[number]

const isRef = (s: string | undefined): s is RefSection => (REF_SECTIONS as readonly (string | undefined)[]).includes(s)
const isGen = (s: string | undefined): s is GenSection => (GEN_SECTIONS as readonly (string | undefined)[]).includes(s)

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  if (parts[0] === 'backup') return { name: 'backup' }
  if (parts[0] === 'credits') return { name: 'credits' }
  if (parts[0] === 'dice') return { name: 'dice' }
  if (parts[0] === 'bot') return { name: 'botSettings' }
  if (parts[0] === 'combat') return parts[1] === 'add' ? { name: 'combatAdd' } : { name: 'combat' }
  if (parts[0] === 'ref') {
    const section = isRef(parts[1]) ? parts[1] : 'rules'
    return parts[2] ? { name: 'refItem', section, id: parts[2] } : { name: 'ref', section }
  }
  if (parts[0] === 'adventures') return parts[1] ? { name: 'adventure', aid: parts[1] } : { name: 'adventures' }
  if (parts[0] === 'gen') return { name: 'gen', section: isGen(parts[1]) ? parts[1] : 'names' }
  if (parts[0] !== 'c' || !parts[1]) return { name: 'home' }
  const cid = parts[1]
  if (cid === 'new') return { name: 'campaignNew' }
  if (parts.length === 2) return { name: 'campaign', cid }
  if (parts[2] === 'edit' && parts.length === 3) return { name: 'campaignEdit', cid }
  if (parts[2] === 'run') return parts[3] ? { name: 'run', cid, scene: parts[3] } : { name: 'run', cid }
  if (parts[2] === 'outline') return { name: 'outline', cid }
  if (parts[2] === 'bot') return { name: 'bot', cid }
  if (parts[2] === 'scan') return { name: 'scan', cid }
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
    case 'dice':
      return '#/dice'
    case 'combat':
      return '#/combat'
    case 'combatAdd':
      return '#/combat/add'
    case 'ref':
      return `#/ref/${route.section}`
    case 'refItem':
      return `#/ref/${route.section}/${enc(route.id)}`
    case 'gen':
      return `#/gen/${route.section}`
    case 'credits':
      return '#/credits'
    case 'adventures':
      return '#/adventures'
    case 'adventure':
      return `#/adventures/${enc(route.aid)}`
    case 'run':
      return `#/c/${enc(route.cid)}/run${route.scene ? `/${enc(route.scene)}` : ''}`
    case 'outline':
      return `#/c/${enc(route.cid)}/outline`
    case 'bot':
      return `#/c/${enc(route.cid)}/bot`
    case 'scan':
      return `#/c/${enc(route.cid)}/scan`
    case 'botSettings':
      return '#/bot'
  }
}

/** Where the on-screen back button goes from each screen. */
export function parentRoute(route: Route): Route | null {
  switch (route.name) {
    case 'home':
    case 'dice':
    case 'combat':
    case 'ref':
    case 'gen':
      return null
    case 'combatAdd':
      return { name: 'combat' }
    case 'refItem':
      return { name: 'ref', section: route.section }
    case 'adventure':
      return { name: 'adventures' }
    case 'run':
    case 'outline':
    case 'bot':
      return { name: 'campaign', cid: route.cid }
    case 'scan':
      return { name: 'list', cid: route.cid, kind: 'character' }
    case 'credits':
    case 'botSettings':
    case 'adventures':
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

export type Tab = 'campaigns' | 'dice' | 'combat' | 'ref' | 'gen'

export function tabOf(route: Route): Tab {
  switch (route.name) {
    case 'dice':
      return 'dice'
    case 'combat':
    case 'combatAdd':
      return 'combat'
    case 'ref':
    case 'refItem':
      return 'ref'
    case 'gen':
      return 'gen'
    default:
      return 'campaigns'
  }
}
