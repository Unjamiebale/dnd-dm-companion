import { allScenes, findScene, getAdventure, runKey } from '../adventures'
import type { Adventure, AdvScene } from '../adventures/types'
import {
  actions, coins, conditions, exhaustion, hpOf, initiativeBonus, inventory, level, passive, signed, spellcasting, summary, totalGp,
} from '../data/character'
import { getState } from '../data/store'
import type { AdventureRun, Campaign, Entity, Kind } from '../data/types'
import { type Combat, combatStore, ordered } from '../tools/combat'
import { hasSlots, slotMax, slotsUsed } from '../tools/slots'
import { hitDiceText } from '../tools/rest'
import { partyOf } from '../tools/party'
import { activeMap, mapSummary } from '../tools/mapActions'

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

/** Matches a name the AI gave to one in a list: exact, then first word, then contained. */
export function matchName<T extends { name: string }>(list: T[], name: string): T | undefined {
  const n = name.trim().toLowerCase()
  if (!n) return undefined
  return (
    list.find((x) => x.name.toLowerCase() === n) ??
    list.find((x) => x.name.toLowerCase().split(/\s+/)[0] === n) ??
    list.find((x) => x.name.toLowerCase().startsWith(n)) ??
    list.find((x) => x.name.toLowerCase().includes(n))
  )
}

export function party(cid: string): Entity[] {
  return partyOf(cid, getState().entities)
}

export function characterLine(e: Entity): string {
  const { hp, max, temp } = hpOf(e)
  const sc = spellcasting(e)
  const conds = conditions(e)
  const exh = exhaustion(e)
  const gear = inventory(e).map((i) => (i.qty === 1 ? i.name : `${i.name} ×${i.qty}`))
  const acts = actions(e)
    .filter((a) => a.name.trim())
    .map((a) => {
      const hit = /^[+-]?\d+$/.test(a.hit.trim()) ? `${signed(Number(a.hit))} to hit` : a.hit
      return `${a.name}${a.time !== 'Action' ? ` (${a.time.toLowerCase()})` : ''}${[hit, a.damage].some(Boolean) ? ` ${[hit, a.damage].filter(Boolean).join(', ')}` : ''}`
    })
  const parts = [
    `${e.name} (${summary(e) || `Level ${level(e)}`}${str(e.fields.player) ? `, played by ${str(e.fields.player)}` : ''})`,
    `HP ${hp ?? '?'}/${max ?? '?'}${temp ? ` +${temp} temp` : ''}`,
    `AC ${typeof e.fields.ac === 'number' ? e.fields.ac : '?'}`,
    hitDiceText(e),
    `initiative ${signed(initiativeBonus(e))}`,
    `passive Perception ${passive(e, 'Perception')}`,
    sc ? `spell save DC ${sc.dc}, spell attack ${signed(sc.attack)}` : '',
    hasSlots(e)
      ? `spell slots left: ${slotMax(e)
          .map((n, i) => (n ? `${i + 1}${['st', 'nd', 'rd'][i] ?? 'th'} ${n - slotsUsed(e)[i]}/${n}` : ''))
          .filter(Boolean)
          .join(', ')}`
      : '',
    conds.length ? `conditions: ${conds.join(', ')}` : '',
    exh ? `Exhaustion ${exh}` : '',
    e.fields.inspiration === true ? 'has Heroic Inspiration' : '',
    acts.length ? `actions: ${acts.join('; ')}` : '',
    gear.length ? `gear: ${gear.join(', ')}` : '',
    `coins: ${totalGp(coins(e))} gp in total`,
  ]
  return '- ' + parts.filter(Boolean).join('; ')
}

export function combatText(c: Combat): string {
  if (!c.combatants.length) return 'No combat.'
  const head = c.activeId ? `Round ${c.round}. Initiative order:` : 'Combatants waiting (combat not started):'
  const rows = ordered(c).map((x) => {
    const hp = x.hp === null ? 'HP ?' : `HP ${x.hp}/${x.maxHp ?? '?'}${x.temp ? ` +${x.temp} temp` : ''}${x.hp <= 0 ? ' (down)' : ''}`
    const bits = [
      `${x.id === c.activeId ? '▶ ' : ''}${x.name}${x.player ? ' [player character]' : ''}`,
      `init ${x.init ?? '–'}`,
      hp,
      `AC ${x.ac ?? '?'}`,
      x.conditions.length ? x.conditions.join(', ') : '',
      x.exhaustion ? `Exhaustion ${x.exhaustion}` : '',
    ]
    return '- ' + bits.filter(Boolean).join('; ')
  })
  return [head, ...rows].join('\n')
}

function entityOf(run: AdventureRun, byId: Map<string, Entity>, kind: Kind, key: string | undefined) {
  return key ? byId.get(run.keys[runKey(kind, key)] ?? '') : undefined
}

/** Everything the DM knows about a scene, as plain text for the AI. */
export function sceneText(adv: Adventure, run: AdventureRun, scene: AdvScene, byId: Map<string, Entity>): string {
  const ref = findScene(adv, scene.id)
  const lines = [`SCENE "${scene.id}": ${scene.title}${ref ? ` (${ref.chapter.title})` : ''}`]
  const place = entityOf(run, byId, 'location', scene.location)
  if (place) lines.push(`Location: ${place.name}. ${str(place.fields.description)}`)
  if (scene.read?.length) lines.push(`Read-aloud text:\n${scene.read.join('\n')}`)
  lines.push(`DM notes (secret): ${scene.notes}`)
  for (const c of scene.checks ?? []) lines.push(`Check: ${c.skill} DC ${c.dc}: ${c.text}`)
  for (const key of scene.npcs ?? []) {
    const n = entityOf(run, byId, 'npc', key)
    if (n) {
      lines.push(
        `NPC ${n.name} (${[str(n.fields.role), str(n.fields.race), str(n.fields.attitude)].filter(Boolean).join(', ')}): ` +
          `${str(n.fields.appearance)} ${str(n.fields.personality)} Secret: ${str(n.fields.secrets)}`,
      )
    }
  }
  const enc = entityOf(run, byId, 'encounter', scene.encounter)
  if (enc) {
    const groups = Array.isArray(enc.fields.monsters) ? (enc.fields.monsters as { monsterId: string; count: number }[]) : []
    const who = groups.map((g) => `${g.count} × ${byId.get(g.monsterId)?.name ?? '?'}`).join(', ')
    lines.push(`Encounter "${enc.name}" (${str(enc.fields.difficulty)}): ${who}. Setup: ${str(enc.fields.setup)} Tactics: ${str(enc.fields.tactics)}`)
  }
  if (scene.treasure) lines.push(`Treasure: ${scene.treasure}`)
  for (const key of scene.items ?? []) {
    const it = entityOf(run, byId, 'item', key)
    if (it) lines.push(`Item ${it.name}: ${str(it.fields.description)}`)
  }
  const notes = run.notes[scene.id]
  if (notes) lines.push(`Notes from earlier play here: ${notes}`)
  lines.push(
    scene.next.length
      ? `Ways on (use go_to_scene with the id): ${scene.next.map((n) => `"${n.to}" = ${n.label}`).join('; ')}`
      : 'This is the final scene of the adventure.',
  )
  return lines.join('\n')
}

/** The parts of the system prompt that don't change during a chapter. */
export function systemPrompt(campaign: Campaign): string {
  const adv = getAdventure(campaign.adventure?.id)
  const parts = [
    `You are the Dungeon Master for a game of Dungeons & Dragons (5th edition, 2024 rules: SRD 5.2). The players share one phone at the table: they read your words aloud or pass the phone round, and type what their characters do. Each player message starts with the speaking character's name, or "Table" when the group speaks together.

How to run the game:
- Keep each reply short enough to read on a small phone screen: usually one to three short paragraphs. Paint the scene with a few vivid details, then hand the spotlight back, usually by asking what they do or, in combat, whose turn it is.
- Never decide what player characters do, say, think or feel. Describe the world and the people in it, and let the players choose.
- Use the tools for everything mechanical, so the app's dice, combat tracker and character sheets stay right. Never make up a dice result.
  - When a player character attempts something uncertain, call ask_check (the players roll on the phone). Use it for attack rolls too, with the attack bonus.
  - Roll for monsters, NPCs, damage and random effects with roll_dice.
  - Record every change with the tools: change_hp for damage and healing, set_condition, change_inventory, change_coins, long_rest.
  - Start fights with start_combat, check the tracker with combat_status, move on with next_turn, and finish with end_combat. In combat, run the monsters' turns yourself (roll their attacks and damage), and on a player's turn wait for them to say what they do.
- Each player message comes with a <table_state> block from the app: the party's current hit points, conditions and gear, the combat tracker, your saved notes and, in a premade adventure, the current scene. Trust it over your memory.
- If the campaign has a battle map, <table_state> lists where each token stands and how far apart they are. Starting a fight puts everyone on the map. Move monsters with move_token on their turns (toward their target, or to a square), and move player characters with move_token when their players say where they go. Check reach and range from the distances, and call map_status to see walls and terrain.
- Keep secrets until the characters discover them. Let the dice decide, describe failure as interesting, and keep the game moving.
- Use remember to save facts you will need later: names you invented, promises, clues found, quest goals.
- Write plain text. You may use **bold** for names of things, and dice like 2d6, but no headings, lists or tables.`,
    `Campaign: ${campaign.name}${campaign.description ? `\n${campaign.description}` : ''}`,
  ]
  if (adv) {
    parts.push(
      `This campaign is the premade adventure "${adv.title}" for levels ${adv.levels}. Follow the current scene's notes, and when the party moves on, call go_to_scene with the next scene's id.`,
      `Pitch (players may know this): ${adv.pitch}`,
      `Background (secret): ${adv.background}`,
      `Running the adventure: ${adv.running}`,
      `Scenes: ${allScenes(adv)
        .map((s) => `"${s.scene.id}" ${s.scene.title}`)
        .join('; ')}`,
    )
  }
  return parts.join('\n\n')
}

/**
 * The table state sent with a player's message. `fullScene` adds the current
 * scene's full notes (sent once per scene per chapter, to keep messages short).
 */
export function tableState(cid: string, memory: string[], fullScene: boolean): { text: string; sceneId: string | null } {
  const { campaigns, entities } = getState()
  const campaign = campaigns.find((c) => c.id === cid)
  const pcs = party(cid)
  const lines = ['<table_state>']
  lines.push(pcs.length ? `Party:\n${pcs.map(characterLine).join('\n')}` : 'Party: no characters on the Party page yet.')
  const c = combatStore.get()
  if (c.combatants.length) lines.push(`Combat tracker:\n${combatText(c)}`)
  const map = activeMap(cid)
  if (map && map.grid.tokens.length) lines.push(mapSummary(map.entity.name, map.grid, c))
  if (memory.length) lines.push(`Your notes:\n${memory.map((m) => `- ${m}`).join('\n')}`)
  let sceneId: string | null = null
  const run = campaign?.adventure
  const adv = getAdventure(run?.id)
  if (adv && run) {
    const ref = findScene(adv, run.scene) ?? allScenes(adv)[0]
    sceneId = ref.scene.id
    if (fullScene) {
      const byId = new Map(entities.filter((e) => e.campaignId === cid).map((e) => [e.id, e]))
      lines.push(`Current scene:\n${sceneText(adv, run, ref.scene, byId)}`)
    } else {
      lines.push(`Current scene: "${ref.scene.id}" ${ref.scene.title} (details given earlier).`)
    }
  }
  lines.push('</table_state>')
  return { text: lines.join('\n\n'), sceneId }
}
