import type { Campaign, Entity } from './types'

const DB_NAME = 'dm-companion'
const DB_VERSION = 1
const CAMPAIGNS = 'campaigns'
const ENTITIES = 'entities'

let dbPromise: Promise<IDBDatabase> | null = null

function openDb(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(CAMPAIGNS)) db.createObjectStore(CAMPAIGNS, { keyPath: 'id' })
      if (!db.objectStoreNames.contains(ENTITIES)) {
        db.createObjectStore(ENTITIES, { keyPath: 'id' }).createIndex('campaignId', 'campaignId')
      }
    }
    req.onsuccess = () => {
      const db = req.result
      // Let a newer version of the app (e.g. in another tab) upgrade the database.
      db.onversionchange = () => {
        db.close()
        dbPromise = null
      }
      resolve(db)
    }
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error ?? new Error('Save was cancelled'))
  })
}

function all<T>(store: IDBObjectStore): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const req = store.getAll()
    req.onsuccess = () => resolve(req.result as T[])
    req.onerror = () => reject(req.error)
  })
}

export async function loadAll(): Promise<{ campaigns: Campaign[]; entities: Entity[] }> {
  const db = await openDb()
  const tx = db.transaction([CAMPAIGNS, ENTITIES], 'readonly')
  const [campaigns, entities] = await Promise.all([
    all<Campaign>(tx.objectStore(CAMPAIGNS)),
    all<Entity>(tx.objectStore(ENTITIES)),
  ])
  return { campaigns, entities }
}

export async function putCampaign(campaign: Campaign): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(CAMPAIGNS, 'readwrite')
  tx.objectStore(CAMPAIGNS).put(campaign)
  await done(tx)
}

export async function putEntities(entities: Entity[]): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(ENTITIES, 'readwrite')
  const store = tx.objectStore(ENTITIES)
  for (const e of entities) store.put(e)
  await done(tx)
}

/** Delete one entity and save the others it was referenced from, in one transaction. */
export async function deleteEntity(id: string, updated: Entity[]): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(ENTITIES, 'readwrite')
  const store = tx.objectStore(ENTITIES)
  store.delete(id)
  for (const e of updated) store.put(e)
  await done(tx)
}

export async function deleteCampaign(campaignId: string, entityIds: string[]): Promise<void> {
  const db = await openDb()
  const tx = db.transaction([CAMPAIGNS, ENTITIES], 'readwrite')
  tx.objectStore(CAMPAIGNS).delete(campaignId)
  const store = tx.objectStore(ENTITIES)
  for (const id of entityIds) store.delete(id)
  await done(tx)
}

/** Replace whole campaigns (and all their contents) in one transaction. */
export async function replaceCampaigns(
  campaigns: Campaign[],
  entities: Entity[],
  removeEntityIds: string[],
): Promise<void> {
  const db = await openDb()
  const tx = db.transaction([CAMPAIGNS, ENTITIES], 'readwrite')
  const cs = tx.objectStore(CAMPAIGNS)
  const es = tx.objectStore(ENTITIES)
  for (const id of removeEntityIds) es.delete(id)
  for (const c of campaigns) cs.put(c)
  for (const e of entities) es.put(e)
  await done(tx)
}

/** Test helper: close the connection so the database can be deleted. */
export async function closeDb(): Promise<void> {
  const db = await dbPromise?.catch(() => null)
  db?.close()
  dbPromise = null
}
