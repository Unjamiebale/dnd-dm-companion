import { roll } from './dice'
import { type Rng, pick, secureRng } from './rng'

// A quick, original loot generator: not the Dungeon Master's Guide tables.

export const TIERS = [
  { label: 'CR 0–4', max: 4 },
  { label: 'CR 5–10', max: 10 },
  { label: 'CR 11–16', max: 16 },
  { label: 'CR 17+', max: 99 },
] as const

export type Tier = 0 | 1 | 2 | 3

export interface LootItemRef {
  id: string
  name: string
  rarity: string
}

export interface Loot {
  coins: { cp: number; sp: number; gp: number; pp: number }
  valuables: string[]
  trinkets: string[]
  magic: LootItemRef[]
}

/** Coin dice per tier: [cp, sp, gp, pp]. Hoards multiply these. */
const COINS: [string, string, string, string][] = [
  ['5d6', '4d6', '2d6', '0'],
  ['4d6*10', '6d6*10', '4d6*5', '1d6'],
  ['0', '4d6*20', '6d6*25', '3d6*5'],
  ['0', '0', '8d6*50', '6d6*20'],
]

const GEMS: [number, string[]][] = [
  [10, ['a chip of banded agate', 'a polished river pebble of blue quartz', 'a bead of moss agate', 'a cloudy moonstone']],
  [50, ['a smoky quartz', 'a bloodstone', 'a pale citrine', 'a slice of polished onyx']],
  [100, ['a deep red garnet', 'a clear amethyst', 'a coral carved into a fish', 'a string of small pearls']],
  [500, ['a black pearl', 'a green tourmaline', 'a flawless topaz']],
  [1000, ['a fiery opal', 'a star sapphire', 'a deep blue emerald-cut sapphire']],
  [5000, ['a perfect diamond the size of a thumbnail', 'a jacinth that glows faintly in torchlight']],
]

const ART: [number, string[]][] = [
  [25, ['a silver locket with a faded portrait', 'a carved bone dice set', 'an embroidered silk handkerchief', 'a small brass mirror']],
  [250, ['a gold ring set with a bloodstone', 'a jade statuette of a heron', 'a silver chalice with gold leaf vines', 'a painted ivory comb']],
  [750, ['a jewelled dagger hilt (blade missing)', 'a gold music box that plays a sea shanty', 'a tapestry of a forgotten coronation']],
  [2500, ['a crown of white gold set with pearls', 'a gem-studded golden idol', 'a platinum armband shaped like a coiled wyrm']],
]

const TRINKETS = [
  'a tin whistle that only plays one note',
  'a map of a town that does not exist',
  "a glass eye that's always slightly warm",
  'a key with no lock, tied with red string',
  "a child's wooden knight with one arm",
  'a pressed flower inside a tiny book of blank pages',
  'a pouch of seeds labelled “Do not plant”',
  'a single dragon scale the size of a coin',
  'a letter sealed with wax, addressed to “whoever finds this”',
  'a compass that points to the nearest tavern',
  'a bent copper coin from a kingdom no one remembers',
  'a candle stub that smells of the sea',
  'a lock of silver hair tied in a ribbon',
  'a dice made of bone with a 7 on one face',
  'a mouse skull painted gold',
  'a small bell that makes no sound',
  'a wanted poster with a sketch of one of the party',
  'a jar of buttons from many different coats',
  'a thimble engraved with a tiny skull',
  'a deck of cards missing all the queens',
]

/** Which rarities can turn up in each tier, with weights. */
const MAGIC: Record<Tier, { chance: number; hoardCount: string; rarities: [string, number][] }> = {
  0: { chance: 5, hoardCount: '1d2', rarities: [['Common', 3], ['Uncommon', 6], ['Rare', 1]] },
  1: { chance: 10, hoardCount: '1d3', rarities: [['Uncommon', 5], ['Rare', 4], ['Very Rare', 1]] },
  2: { chance: 15, hoardCount: '1d4', rarities: [['Rare', 5], ['Very Rare', 4], ['Legendary', 1]] },
  3: { chance: 20, hoardCount: '1d4+1', rarities: [['Rare', 2], ['Very Rare', 5], ['Legendary', 3]] },
}

function coin(expr: string, rng: Rng, times = 1): number {
  if (expr === '0') return 0
  const [dice, mult = '1'] = expr.split('*')
  return roll(dice, { rng }).total * Number(mult) * times
}

function weighted<T>(list: [T, number][], rng: Rng): T {
  let n = rng(list.reduce((s, [, w]) => s + w, 0))
  for (const [v, w] of list) if ((n -= w) <= 0) return v
  return list[0][0]
}

/** True if an item can drop at this rarity ("Rare", or a variable rarity that includes it). */
const hasRarity = (item: LootItemRef, rarity: string) => item.rarity === rarity || item.rarity.startsWith(`${rarity} (`)

function magicItem(tier: Tier, items: LootItemRef[], rng: Rng): LootItemRef | null {
  for (let tries = 0; tries < 5; tries++) {
    const rarity = weighted(MAGIC[tier].rarities, rng)
    const pool = items.filter((i) => hasRarity(i, rarity))
    if (pool.length) return pick(pool, rng)
  }
  return null
}

export function generateLoot(kind: 'individual' | 'hoard', tier: Tier, items: LootItemRef[], rng: Rng = secureRng): Loot {
  const [cp, sp, gp, pp] = COINS[tier]
  const times = kind === 'hoard' ? 10 : 1
  const loot: Loot = {
    coins: { cp: coin(cp, rng, times), sp: coin(sp, rng, times), gp: coin(gp, rng, times), pp: coin(pp, rng, times) },
    valuables: [],
    trinkets: [],
    magic: [],
  }

  if (kind === 'individual') {
    if (rng(100) <= 25) loot.trinkets.push(pick(TRINKETS, rng))
    if (rng(100) <= MAGIC[tier].chance) {
      const m = magicItem(tier, items, rng)
      if (m) loot.magic.push(m)
    }
    return loot
  }

  // Hoard: a handful of gems or art pieces from this tier's value range, a trinket or two, and magic items.
  const gemTiers = GEMS.slice(tier, tier + 3)
  const artTiers = ART.slice(Math.max(0, tier - 1), tier + 1)
  const pieces = roll('1d4+1', { rng }).total
  for (let i = 0; i < pieces; i++) {
    const [value, names] = rng(2) === 1 ? pick(gemTiers, rng) : pick(artTiers, rng)
    loot.valuables.push(`${pick(names, rng)} (${value.toLocaleString()} gp)`)
  }
  for (let i = roll('1d2', { rng }).total; i > 0; i--) loot.trinkets.push(pick(TRINKETS, rng))
  for (let i = roll(MAGIC[tier].hoardCount, { rng }).total; i > 0; i--) {
    const m = magicItem(tier, items, rng)
    if (m && !loot.magic.some((x) => x.id === m.id)) loot.magic.push(m)
  }
  return loot
}

export function tierForCr(cr: number): Tier {
  return TIERS.findIndex((t) => cr <= t.max) as Tier
}

/** Value of valuables, from the "(250 gp)" at the end of each line. */
export function lootValueGp(loot: Loot): number {
  const { cp, sp, gp, pp } = loot.coins
  const valuables = loot.valuables.reduce((s, v) => s + Number(/\(([\d,]+) gp\)$/.exec(v)?.[1].replace(/,/g, '') ?? 0), 0)
  return Math.floor(cp / 100 + sp / 10 + gp + pp * 10 + valuables)
}
