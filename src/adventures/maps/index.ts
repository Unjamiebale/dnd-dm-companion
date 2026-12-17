import type { MapGrid, MapNote } from '../../data/types'
import type { Adventure } from '../types'
import { Canvas } from './canvas'
import { MAP_PLANS } from './plans'

export { MAP_PLANS }

export interface AdventureMap {
  name: string
  /** The adventure location the map is of (its top place). */
  location: string
  width: number
  height: number
  grid: MapGrid
  notes: string
}

export const hasMap = (adv: Adventure | undefined) => !!adv && !!MAP_PLANS[adv.id]
export const mapName = (adv: Adventure) => `${adv.title}: full map`

/**
 * The adventure's full map, drawn the same way every time. Each location gets a numbered note saying what is
 * there, which fights happen there and in which scenes; the fog hides everything but where the adventure starts.
 * `monsterName` turns an adventure monster key into the name the campaign uses.
 */
export function adventureMap(adv: Adventure, monsterName: (key: string) => string): AdventureMap | null {
  const plan = MAP_PLANS[adv.id]
  if (!plan) return null
  const c = new Canvas(plan.w, plan.h, adv.id, plan.base)
  plan.draw(c)
  c.finish()

  const scenes = adv.chapters.flatMap((ch) => ch.scenes).map((scene, index) => ({ scene, index }))
  const notes: MapNote[] = []
  let n = 0
  for (const loc of adv.locations) {
    const a = c.areas.get(loc.key)
    if (!a) continue
    const fights = adv.encounters
      .filter((e) => e.location === loc.key)
      .map((e) => `⚔️ ${e.name} (${e.difficulty}): ${e.monsters.map((m) => `${m.count} × ${monsterName(m.m)}`).join(', ')}.`)
    const here = scenes.filter((s) => s.scene.location === loc.key).map((s) => `${s.index + 1}. ${s.scene.title}`)
    const text = [`${loc.name} (${loc.type}). ${loc.description.replace(/\*\*/g, '')}`, ...fights, here.length ? `Scenes: ${here.join('; ')}.` : '']
    notes.push({ id: `loc-${loc.key}`, x: a.at.x, y: a.at.y, label: String(++n), text: text.filter(Boolean).join('\n') })
  }
  c.extra.forEach((e, i) => {
    // Letters for the extra notes: A, B, … Z, then AA, AB …
    const label = i < 26 ? String.fromCharCode(65 + i) : `A${String.fromCharCode(65 + i - 26)}`
    notes.push({ id: `note-${i}`, x: e.at.x, y: e.at.y, label, text: e.text })
  })

  // Fog over everything except the place the adventure starts.
  const start = c.areas.get(scenes[0]?.scene.location ?? '')
  const fog = Array.from({ length: plan.w * plan.h }, () => '1')
  if (start) {
    // A start that is most of the map (a whole county or city) shows just the part round its number.
    const big = start.rect.w * start.rect.h > (plan.w * plan.h) / 2
    const r = big ? { x: start.at.x - 10, y: start.at.y - 8, w: 21, h: 17 } : start.rect
    for (let y = Math.max(0, r.y); y < Math.min(plan.h, r.y + r.h); y++) for (let x = Math.max(0, r.x); x < Math.min(plan.w, r.x + r.w); x++) fog[y * plan.w + x] = '0'
  }

  const top = adv.locations.find((l) => !l.parent) ?? adv.locations[0]
  return {
    name: mapName(adv),
    location: top?.key ?? '',
    width: plan.w,
    height: plan.h,
    grid: { w: plan.w, h: plan.h, tiles: c.t.join(''), tokens: [], notes, fog: fog.join('') },
    notes:
      `Every place in ${adv.title} on one map. Numbers are the adventure’s locations, letters are extra DM notes; tap one to read it. ` +
      'Inside each place a square is 5 ft, but the roads between places are shortened to fit. Places underground, or out of this world, ' +
      'are drawn in walled boxes of their own. The fog hides everything except where the adventure starts: clear it as the party explores. ' +
      'Drawn by the app for this adventure; change anything you like.',
  }
}
