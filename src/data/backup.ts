import { reviveLog } from '../bot/store'
import type { BotLog } from '../bot/types'
import { coinsOf } from './character'
import { KIND_DEFS } from './schema'
import { reviveGrid } from '../tools/map'
import { ACTION_TIMES, type ActionTime, type AdventureRun, type Campaign, type CharAction, type Entity, type FieldValue, isKind } from './types'

export const BACKUP_APP = 'dnd-dm-companion'
export const BACKUP_VERSION = 1

export interface Backup {
  app: typeof BACKUP_APP
  version: number
  exportedAt: string
  campaigns: Campaign[]
  entities: Entity[]
  /** Each campaign's Bot DM story and memory, by campaign id. Never the Bot DM settings or API key. */
  botLogs?: Record<string, BotLog>
}

export function makeBackup(campaigns: Campaign[], entities: Entity[], now = new Date(), botLogs: Record<string, BotLog> = {}): Backup {
  const ids = new Set(campaigns.map((c) => c.id))
  const logs = Object.fromEntries(Object.entries(botLogs).filter(([cid, l]) => ids.has(cid) && (l.entries.length > 0 || l.memory.length > 0)))
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    campaigns,
    entities: entities.filter((e) => ids.has(e.campaignId)),
    ...(Object.keys(logs).length ? { botLogs: logs } : {}),
  }
}

export function backupFileName(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `dm-companion-backup-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`
}

export class BackupError extends Error {}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const text = (v: unknown) => (typeof v === 'string' ? v : '')
const time = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback)

const strMap = (v: unknown): Record<string, string> =>
  isObj(v) ? Object.fromEntries(Object.entries(v).filter((e): e is [string, string] => typeof e[1] === 'string')) : {}

/** A premade adventure's progress, or undefined if it is missing or malformed. */
function cleanRun(v: unknown): AdventureRun | undefined {
  if (!isObj(v) || typeof v.id !== 'string' || !v.id) return undefined
  return {
    id: v.id,
    scene: text(v.scene),
    visited: Array.isArray(v.visited) ? v.visited.filter((x): x is string => typeof x === 'string') : [],
    keys: strMap(v.keys),
    notes: strMap(v.notes),
  }
}

/** A character's actions from a file or a scan, with anything malformed dropped. */
export function cleanActions(v: unknown[]): CharAction[] {
  return v
    .filter(isObj)
    .map((x) => ({
      name: text(x.name).trim(),
      time: (ACTION_TIMES as readonly string[]).includes(text(x.time)) ? (x.time as ActionTime) : 'Action',
      hit: text(x.hit).trim(),
      damage: text(x.damage).trim(),
      notes: text(x.notes).trim(),
    }))
    .filter((x) => x.name || x.damage || x.notes)
}

/** Keep only fields the app knows, with the right shape, so a bad file can't break the screens. */
export function cleanFields(kind: Entity['kind'], raw: unknown): Record<string, FieldValue> {
  const src = isObj(raw) ? raw : {}
  const out: Record<string, FieldValue> = {}
  for (const def of KIND_DEFS[kind].fields) {
    const v = src[def.key]
    if (v === undefined || v === null) continue
    switch (def.type) {
      case 'number':
        if (typeof v === 'number' && Number.isFinite(v)) out[def.key] = v
        break
      case 'check':
        if (typeof v === 'boolean') out[def.key] = v
        break
      case 'refs':
        if (Array.isArray(v)) out[def.key] = v.filter((x): x is string => typeof x === 'string')
        break
      case 'monsters':
        if (Array.isArray(v)) {
          out[def.key] = v
            .filter(isObj)
            .filter((g) => typeof g.monsterId === 'string')
            .map((g) => ({
              monsterId: g.monsterId as string,
              count: typeof g.count === 'number' && g.count >= 1 ? Math.min(30, Math.floor(g.count)) : 1,
            }))
        }
        break
      case 'picks':
        if (Array.isArray(v)) out[def.key] = v.filter((x): x is string => typeof x === 'string' && def.options.includes(x))
        break
      case 'inventory':
        if (Array.isArray(v)) {
          out[def.key] = v.filter(isObj).map((x) => ({
            name: text(x.name),
            qty: typeof x.qty === 'number' && Number.isFinite(x.qty) ? Math.max(0, Math.trunc(x.qty)) : 1,
            note: text(x.note),
          }))
        }
        break
      case 'actions':
        if (Array.isArray(v)) out[def.key] = cleanActions(v)
        break
      case 'slots':
        if (Array.isArray(v)) out[def.key] = v.slice(0, 9).map((n) => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0))
        break
      case 'coins':
        if (isObj(v)) out[def.key] = coinsOf(v)
        break
      case 'grid': {
        const g = reviveGrid(v)
        if (g) out[def.key] = g
        break
      }
      case 'abilities':
        if (isObj(v)) {
          const score = (k: string) => (typeof v[k] === 'number' ? (v[k] as number) : 10)
          out[def.key] = { str: score('str'), dex: score('dex'), con: score('con'), int: score('int'), wis: score('wis'), cha: score('cha') }
        }
        break
      default:
        if (typeof v === 'string') out[def.key] = v
    }
  }
  return out
}

/** Read a backup file's text. Throws BackupError with a message fit to show the DM. */
export function parseBackup(json: string): Backup {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch {
    throw new BackupError('This file is not a DM Companion backup (it is not valid JSON).')
  }
  if (!isObj(data) || data.app !== BACKUP_APP) {
    throw new BackupError('This file is not a DM Companion backup.')
  }
  if (typeof data.version !== 'number' || data.version > BACKUP_VERSION) {
    throw new BackupError('This backup was made by a newer version of the app. Update the app and try again.')
  }
  if (!Array.isArray(data.campaigns) || !Array.isArray(data.entities)) {
    throw new BackupError('This backup is damaged: campaign data is missing.')
  }

  const now = Date.now()
  const campaigns: Campaign[] = []
  for (const c of data.campaigns) {
    if (!isObj(c) || typeof c.id !== 'string' || !c.id) continue
    const adventure = cleanRun(c.adventure)
    campaigns.push({
      id: c.id,
      name: text(c.name) || 'Untitled campaign',
      description: text(c.description),
      createdAt: time(c.createdAt, now),
      updatedAt: time(c.updatedAt, now),
      ...(adventure ? { adventure } : {}),
    })
  }
  const campaignIds = new Set(campaigns.map((c) => c.id))

  const entities: Entity[] = []
  const seen = new Set<string>()
  for (const e of data.entities) {
    if (!isObj(e) || typeof e.id !== 'string' || !e.id || seen.has(e.id)) continue
    if (typeof e.campaignId !== 'string' || !campaignIds.has(e.campaignId) || !isKind(e.kind)) continue
    seen.add(e.id)
    entities.push({
      id: e.id,
      campaignId: e.campaignId,
      kind: e.kind,
      name: text(e.name) || `Untitled ${KIND_DEFS[e.kind].label.toLowerCase()}`,
      fields: cleanFields(e.kind, e.fields),
      createdAt: time(e.createdAt, now),
      updatedAt: time(e.updatedAt, now),
    })
  }

  const botLogs: Record<string, BotLog> = {}
  if (isObj(data.botLogs)) {
    for (const [cid, raw] of Object.entries(data.botLogs)) {
      const log = campaignIds.has(cid) ? reviveLog(raw) : null
      if (log && (log.entries.length || log.memory.length)) botLogs[cid] = log
    }
  }

  if (campaigns.length === 0) throw new BackupError('This backup has no campaigns in it.')
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: text(data.exportedAt),
    campaigns,
    entities,
    ...(Object.keys(botLogs).length ? { botLogs } : {}),
  }
}
