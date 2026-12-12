import { cleanActions, cleanFields } from '../data/backup'
import { ABILITY_NAMES, SKILLS } from '../data/character'
import { ACTION_TIMES, type FieldValue, type InventoryItem } from '../data/types'
import { baseUrl } from './local'

/**
 * Reading a photo or PDF of a character sheet into a new character, with the user's own Claude key
 * or a local AI that can see images. Nothing is kept anywhere but the phone.
 */

export interface SheetFile {
  kind: 'image' | 'pdf'
  /** e.g. image/jpeg, application/pdf */
  mediaType: string
  /** Base64, without the data: prefix. */
  data: string
  name: string
}

const str = { type: 'string' }
const int = { type: 'integer' }
const closed = (properties: Record<string, unknown>) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false })

/** What the AI fills in. Every key is required; empty values mean "not on the sheet". */
export const SHEET_SCHEMA = closed({
  is_character_sheet: { type: 'boolean', description: 'false if the pictures are not a D&D character sheet' },
  name: str,
  player: str,
  species: { type: 'string', description: 'Species or race, e.g. Dragonborn, Hill Dwarf -> Dwarf' },
  lineage: { type: 'string', description: 'Subrace, lineage, draconic ancestry or legacy, if any' },
  class: { type: 'string', description: 'Class name; for several classes join them like "Fighter/Wizard"' },
  subclass: str,
  level: { type: 'integer', description: 'Total character level' },
  background: str,
  alignment: str,
  armor_class: int,
  max_hp: int,
  current_hp: { type: 'integer', description: '0 if blank' },
  temp_hp: int,
  hit_dice: { type: 'string', description: 'e.g. 3d10, or 2d8 + 1d6' },
  speed: { type: 'string', description: 'e.g. 30 ft.' },
  abilities: closed({ str: int, dex: int, con: int, int: int, wis: int, cha: int }),
  saving_throws: { type: 'array', items: { type: 'string', enum: [...ABILITY_NAMES] }, description: 'Only the proficient ones' },
  skills: { type: 'array', items: { type: 'string', enum: SKILLS.map((s) => s.name) }, description: 'Proficient skills (filled-in markers)' },
  expertise: { type: 'array', items: { type: 'string', enum: SKILLS.map((s) => s.name) }, description: 'Skills with double proficiency' },
  spellcasting_ability: { type: 'string', enum: ['', 'Intelligence', 'Wisdom', 'Charisma'] },
  languages: { type: 'string', description: 'Comma separated' },
  proficiencies: { type: 'string', description: 'Armor, weapon and tool training' },
  features: { type: 'string', description: 'Class features, species traits and feats, one per line, with short descriptions as written' },
  actions: {
    type: 'array',
    description: 'Every weapon attack and other action on the sheet (attacks, Second Wind, Breath Weapon, Cunning Action…)',
    items: closed({
      name: str,
      time: { type: 'string', enum: [...ACTION_TIMES], description: 'Action, Bonus action, Reaction, or Other' },
      hit: { type: 'string', description: 'Attack bonus like "+5", or a save like "DC 13 Dex"; "" if none' },
      damage: { type: 'string', description: 'Damage or healing like "1d8+3 slashing"; "" if none' },
      notes: { type: 'string', description: 'Range, uses, other effects; "" if none' },
    }),
  },
  spells: {
    type: 'string',
    description: 'One line per spell level with the spell names separated by commas, like "Cantrips: Fire Bolt, Light" then "1st (2 slots): Magic Missile, Shield"',
  },
  heroic_inspiration: { type: 'boolean', description: 'true if Heroic Inspiration (or Inspiration) is marked' },
  inventory: { type: 'array', items: closed({ name: str, qty: int, note: str }) },
  coins: closed({ cp: int, sp: int, ep: int, gp: int, pp: int }),
  notes: { type: 'string', description: 'Personality, ideals, bonds, flaws, backstory, appearance' },
  unreadable: { type: 'string', description: 'Anything you could not read clearly, so the DM can check it; empty if all was clear' },
})

const PROMPT = `These pictures are a Dungeons & Dragons character sheet (any layout: the official sheet, a printout from an app, or handwritten notes; it may span several pages).
Copy what is written into the fields. Don't invent anything: use "" for missing text, 0 for missing numbers and [] for missing lists.
- Ability scores are the scores themselves (like 16), not the modifiers (like +3). If only modifiers are given, leave the score 0.
- Saving throws, skills and expertise: list only those marked as proficient (filled circles or ticks), or whose bonus shows proficiency.
- If the class line says something like "Fighter 3 / Wizard 2", class is "Fighter/Wizard" and level is 5.
- Put every attack and action into "actions": e.g. {"name": "Longsword", "time": "Action", "hit": "+5", "damage": "1d8+3 slashing", "notes": "two hands: 1d10+3"}. Bonus actions and reactions get that time.
- Write spells one line per level: "Cantrips: …", then "1st (2 slots): …", "2nd (1 slot): …", with full spell names separated by commas.
If something is hard to read, give your best reading and mention it in "unreadable".`

export interface ScanResult {
  name: string
  fields: Record<string, FieldValue>
  unreadable: string
}

const s = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.trunc(v) : 0)
const pos = (v: unknown) => (n(v) > 0 ? n(v) : null)

/** The AI's answer as character fields, cleaned like a backup so nothing odd gets in. */
export function sheetToCharacter(raw: unknown): ScanResult {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  if (o.is_character_sheet === false) throw new Error('That doesn’t look like a character sheet. Try a clearer photo of the whole page.')
  const ab = (o.abilities && typeof o.abilities === 'object' ? o.abilities : {}) as Record<string, unknown>
  const score = (k: string) => (n(ab[k]) >= 1 && n(ab[k]) <= 30 ? n(ab[k]) : 10)
  const maxHp = pos(o.max_hp)
  const cur = pos(o.current_hp)
  const inv: InventoryItem[] = (Array.isArray(o.inventory) ? o.inventory : [])
    .map((x) => (x && typeof x === 'object' ? (x as Record<string, unknown>) : {}))
    .filter((x) => s(x.name))
    .map((x) => ({ name: s(x.name), qty: Math.max(1, n(x.qty) || 1), note: s(x.note) }))
  const coin = (o.coins && typeof o.coins === 'object' ? o.coins : {}) as Record<string, unknown>
  const cls = [s(o.class), s(o.subclass) && `(${s(o.subclass)})`].filter(Boolean)
  // Older or looser AI answers may still send attacks as text: keep those in the features.
  const features = [s(o.features), s(o.attacks) && `ATTACKS\n${s(o.attacks)}`].filter(Boolean).join('\n\n')
  const fields = cleanFields('character', {
    player: s(o.player),
    species: s(o.species),
    lineage: s(o.lineage),
    class: s(o.class),
    level: Math.min(20, Math.max(1, n(o.level) || 1)),
    background: s(o.background),
    alignment: s(o.alignment),
    ac: pos(o.armor_class),
    maxHp,
    // Blank or full current HP means "full" in this app.
    hp: cur !== null && maxHp !== null && cur < maxHp ? cur : null,
    tempHp: n(o.temp_hp) > 0 ? n(o.temp_hp) : null,
    hitDice: s(o.hit_dice),
    speed: s(o.speed),
    abilities: { str: score('str'), dex: score('dex'), con: score('con'), int: score('int'), wis: score('wis'), cha: score('cha') },
    saves: Array.isArray(o.saving_throws) ? o.saving_throws : [],
    skills: Array.isArray(o.skills) ? o.skills : [],
    expertise: Array.isArray(o.expertise) ? o.expertise : [],
    spellAbility: s(o.spellcasting_ability),
    languages: s(o.languages),
    proficiencies: s(o.proficiencies),
    features: cls.length > 1 ? `Subclass: ${s(o.subclass)}\n${features}`.trim() : features,
    actions: cleanActions(Array.isArray(o.actions) ? o.actions : []),
    spells: s(o.spells),
    inventory: inv,
    inspiration: o.heroic_inspiration === true,
    coins: { cp: Math.max(0, n(coin.cp)), sp: Math.max(0, n(coin.sp)), ep: Math.max(0, n(coin.ep)), gp: Math.max(0, n(coin.gp)), pp: Math.max(0, n(coin.pp)) },
    notes: s(o.notes),
  })
  return { name: s(o.name) || 'New character', fields, unreadable: s(o.unreadable) }
}

/** Pull the JSON object out of a reply that may have words or <think> around it. */
export function parseJsonReply(text: string): unknown {
  const t = text.replace(/<think>[\s\S]*?<\/think>/g, '')
  const a = t.indexOf('{')
  const b = t.lastIndexOf('}')
  if (a < 0 || b <= a) throw new Error('The AI didn’t send the sheet back in a form the app can read. Try again.')
  try {
    return JSON.parse(t.slice(a, b + 1))
  } catch {
    throw new Error('The AI’s answer was cut off or garbled. Try again, or try a clearer photo.')
  }
}

/** Models whose refusals the API can hand to a fallback model. */
const HAS_FALLBACK = new Set(['claude-opus-5-5', 'claude-sonnet-5-5'])

export async function scanWithClaude(key: string, model: string, files: SheetFile[]): Promise<ScanResult> {
  const { default: A } = await import('@anthropic-ai/sdk')
  // The key is the user's own, typed into this phone; it only ever goes to api.anthropic.com.
  const client = new A({ apiKey: key.trim(), dangerouslyAllowBrowser: true, maxRetries: 2 })
  const fallback = HAS_FALLBACK.has(model)
  const content = [
    ...files.map((f) =>
      f.kind === 'pdf'
        ? ({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: f.data } } as const)
        : ({ type: 'image', source: { type: 'base64', media_type: f.mediaType as 'image/jpeg', data: f.data } } as const),
    ),
    { type: 'text' as const, text: PROMPT },
  ]
  let res
  try {
    res = await client.beta.messages.create({
      model,
      max_tokens: 16000,
      ...(fallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SHEET_SCHEMA } },
      messages: [{ role: 'user', content }],
    })
  } catch (err) {
    if (err instanceof A.AuthenticationError) throw new Error('Claude didn’t accept the API key. Check it in Bot DM settings.')
    if (err instanceof A.RateLimitError) throw new Error('Too many requests, or the account is out of credit. Wait a minute, or check your Claude Console billing.')
    if (err instanceof A.APIConnectionError) throw new Error('Couldn’t reach Claude. Check the phone’s internet connection.')
    if (err instanceof A.APIError) throw new Error(`Claude couldn’t read it (${err.status ?? 'error'}): ${err.message}`)
    throw err
  }
  if (res.stop_reason === 'refusal') throw new Error('Claude declined to read this file. Try a different photo.')
  if (res.stop_reason === 'max_tokens') throw new Error('The sheet was too long to read in one go. Try sending fewer pages.')
  const text = res.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('')
  return sheetToCharacter(parseJsonReply(text))
}

/** Local servers (Ollama, LM Studio) take pictures as data URLs; PDFs aren't supported there. */
export async function scanWithLocal(url: string, model: string, files: SheetFile[]): Promise<ScanResult> {
  if (files.some((f) => f.kind === 'pdf')) throw new Error('The local AI can read photos but not PDFs. Take a screenshot or photo of each page instead.')
  const base = baseUrl(url)
  const messages = [
    {
      role: 'user',
      content: [
        { type: 'text', text: `${PROMPT}\n\nAnswer with only a JSON object with these keys: ${Object.keys(SHEET_SCHEMA.properties).join(', ')}.` },
        ...files.map((f) => ({ type: 'image_url', image_url: { url: `data:${f.mediaType};base64,${f.data}` } })),
      ],
    },
  ]
  const post = (withFormat: boolean) =>
    fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        ...(withFormat ? { response_format: { type: 'json_schema', json_schema: { name: 'character_sheet', schema: SHEET_SCHEMA, strict: true } } } : {}),
      }),
    })
  let res: Response
  try {
    res = await post(true)
    if (res.status === 400) res = await post(false)
  } catch {
    throw new Error(`Couldn’t reach the local AI at ${base}. Check it is running and the address in Bot DM settings.`)
  }
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 300)
    throw new Error(
      /image|vision|multimodal/i.test(detail)
        ? `This local model can’t look at pictures. Use one that can, such as llava or gemma3. (${detail})`
        : `The local AI answered ${res.status}: ${detail || res.statusText}`,
    )
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string | null } }[] }
  return sheetToCharacter(parseJsonReply(data.choices?.[0]?.message?.content ?? ''))
}

/** Read a picked file, shrinking photos so they upload quickly and cost less. */
export async function readSheetFile(file: File, maxSide = 1600): Promise<SheetFile> {
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
    if (file.size > 20 * 1024 * 1024) throw new Error(`${file.name} is over 20 MB; that's too big to send.`)
    return { kind: 'pdf', mediaType: 'application/pdf', data: await toBase64(file), name: file.name }
  }
  if (!file.type.startsWith('image/') && !/\.(jpe?g|png|heic|heif|webp|gif)$/i.test(file.name)) {
    throw new Error(`${file.name} isn’t a photo or a PDF.`)
  }
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) throw new Error(`Couldn’t open ${file.name} as a picture.`)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This phone couldn’t prepare the picture.')
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const url = canvas.toDataURL('image/jpeg', 0.85)
  return { kind: 'image', mediaType: 'image/jpeg', data: url.slice(url.indexOf(',') + 1), name: file.name }
}

function toBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => {
      const u = String(r.result)
      resolve(u.slice(u.indexOf(',') + 1))
    }
    r.onerror = () => reject(new Error('Couldn’t read the file.'))
    r.readAsDataURL(file)
  })
}
