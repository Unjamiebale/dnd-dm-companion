import { importCampaigns } from '../data/store'
import type { Campaign } from '../data/types'
import { loadSrd } from '../srd/srd'
import { buildCampaign } from './index'
import type { Adventure } from './types'

/** Make a new campaign from a premade adventure and save it. */
export async function startAdventure(adv: Adventure): Promise<Campaign> {
  const [monsters, items] = await Promise.all([loadSrd('monsters'), loadSrd('items')])
  const { campaign, entities } = buildCampaign(adv, { monsters, items })
  await importCampaigns([campaign], entities)
  return campaign
}
