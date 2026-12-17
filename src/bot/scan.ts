import { cleanActions, cleanFields } from '../data/backup'
import { ABILITY_NAMES, SKILLS } from '../data/character'
import { ACTION_TIMES, type FieldValue, type InventoryItem } from '../data/types'
import { baseUrl, blockedAsMixedContent } from './local'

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

/**
 * Text from whatever the AI sent: small local models send lists, objects or numbers where text was
 * asked for, so those are turned into lines.
 */
const s = (v: unknown): string => {
  if (typeof v === 'string') return v.trim()
  if (typeof v === 'number' && Number.isFinite(v)) return String(v)
  if (Array.isArray(v)) return v.map(s).filter(Boolean).join('\n')
  if (v && typeof v === 'object') {
    return Object.entries(v)
      .map(([k, x]) => (s(x) ? `${k}: ${s(x)}` : ''))
      .filter(Boolean)
      .join('\n')
  }
  return ''
}
/** A whole number, also from text like "16", "+3" or "30 ft.". */
const n = (v: unknown): number => {
  if (typeof v === 'number' && Number.isFinite(v)) return Math.trunc(v)
  if (typeof v === 'string') {
    const m = v.replace(/[−–]/g, '-').match(/[-+]?\d+/)
    return m ? parseInt(m[0], 10) : 0
  }
  return 0
}
const pos = (v: unknown) => (n(v) > 0 ? n(v) : null)
const key = (t: string) => t.toLowerCase().replace(/[^a-z]/g, '')
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : typeof v === 'string' && v.trim() ? v.split(/[,;\n]/) : [])

/** "STR", "strength save", "Str" → "Strength". */
function abilityName(v: unknown): string | null {
  const k = key(s(v)).slice(0, 3)
  return ABILITY_NAMES.find((a) => a.toLowerCase().startsWith(k) && k.length === 3) ?? null
}
/** "sleight of hand (dex)", "AnimalHandling" → the skill's proper name. */
function skillName(v: unknown): string | null {
  const k = key(s(v).replace(/\(.*\)/, ''))
  return SKILLS.find((x) => key(x.name) === k)?.name ?? (k.length >= 4 ? (SKILLS.find((x) => key(x.name).startsWith(k))?.name ?? null) : null)
}
function actionTime(v: unknown): string {
  const k = key(s(v))
  return k.startsWith('bonus') ? 'Bonus action' : k.startsWith('reaction') ? 'Reaction' : k === '' || k.startsWith('action') || k === '1action' ? 'Action' : 'Other'
}

/** The AI's answer as character fields, cleaned like a backup so nothing odd gets in. */
export function sheetToCharacter(raw: unknown): ScanResult {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  if (o.is_character_sheet === false || o.is_character_sheet === 'false') throw new Error('That doesn’t look like a character sheet. Try a clearer photo of the whole page.')
  // Ability scores under any name: str, STR, strength, Strength score…
  const ab: Record<string, unknown> = {}
  for (const [k, x] of Object.entries(o.abilities && typeof o.abilities === 'object' ? o.abilities : {})) {
    const a = abilityName(k)
    if (a) ab[a.slice(0, 3).toLowerCase()] = x && typeof x === 'object' ? ((x as Record<string, unknown>).score ?? (x as Record<string, unknown>).value) : x
  }
  const score = (k: string) => {
    // "+2" is a modifier, not a score: the score is about 10 + twice that.
    if (typeof ab[k] === 'string' && /^\s*[+−-]/.test(ab[k])) return Math.min(30, Math.max(1, 10 + 2 * n(ab[k])))
    return n(ab[k]) >= 1 && n(ab[k]) <= 30 ? n(ab[k]) : 10
  }
  const maxHp = pos(o.max_hp)
  const cur = pos(o.current_hp)
  const inv: InventoryItem[] = list(o.inventory)
    .map((x) => (x && typeof x === 'object' ? (x as Record<string, unknown>) : { name: s(x) }))
    .filter((x) => s(x.name))
    .map((x) => ({ name: s(x.name), qty: Math.max(1, n(x.qty ?? x.quantity) || 1), note: s(x.note ?? x.notes) }))
  const coin = (o.coins && typeof o.coins === 'object' ? o.coins : {}) as Record<string, unknown>
  // "Fighter 3" in the class with no level of its own.
  let className = s(o.class)
  let level = n(o.level)
  const lv = className.match(/^(.*?)\s*(?:level|lvl)?\s*(\d+)$/i)
  if (lv && !/\//.test(className)) {
    className = lv[1].trim()
    if (!level) level = parseInt(lv[2], 10)
  }
  const cls = [className, s(o.subclass) && `(${s(o.subclass)})`].filter(Boolean)
  // Older or looser AI answers may still send attacks as text: keep those in the features.
  const features = [s(o.features), s(o.attacks) && `ATTACKS\n${s(o.attacks)}`].filter(Boolean).join('\n\n')
  const fields = cleanFields('character', {
    player: s(o.player),
    species: s(o.species),
    lineage: s(o.lineage),
    class: className,
    level: Math.min(20, Math.max(1, level || 1)),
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
    saves: [...new Set(list(o.saving_throws).map(abilityName).filter(Boolean))],
    skills: [...new Set(list(o.skills).map(skillName).filter(Boolean))],
    expertise: [...new Set(list(o.expertise).map(skillName).filter(Boolean))],
    spellAbility: (['Intelligence', 'Wisdom', 'Charisma'] as string[]).includes(abilityName(o.spellcasting_ability) ?? '') ? abilityName(o.spellcasting_ability) : '',
    languages: s(o.languages),
    proficiencies: s(o.proficiencies),
    features: cls.length > 1 ? `Subclass: ${s(o.subclass)}\n${features}`.trim() : features,
    actions: cleanActions(
      list(o.actions).map((x) => {
        if (!x || typeof x !== 'object') return { name: s(x), time: 'Action' }
        const a = x as Record<string, unknown>
        const hit = typeof a.hit === 'number' ? `${a.hit >= 0 ? '+' : ''}${a.hit}` : s(a.hit ?? a.to_hit ?? a.attack_bonus)
        return { name: s(a.name), time: actionTime(a.time), hit, damage: s(a.damage), notes: s(a.notes) }
      }),
    ),
    spells: s(o.spells),
    inventory: inv,
    inspiration: o.heroic_inspiration === true || o.heroic_inspiration === 'true',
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

/** An outline of the answer, which small local models follow much better than a list of keys. */
function outline(schema: Record<string, unknown>): unknown {
  const t = schema.type
  if (t === 'object') return Object.fromEntries(Object.entries(schema.properties as Record<string, Record<string, unknown>>).map(([k, v]) => [k, outline(v)]))
  if (t === 'array') {
    const items = schema.items as Record<string, unknown>
    return items.type === 'object' ? [outline(items)] : []
  }
  return t === 'integer' ? 0 : t === 'boolean' ? (schema === SHEET_SCHEMA.properties.is_character_sheet ? true : false) : ''
}
const LOCAL_PROMPT = `${PROMPT}

Answer with only one JSON object shaped exactly like this (fill in the values; keep every key):
${JSON.stringify(outline(SHEET_SCHEMA))}`

class NoPictures extends Error {}

/** One request to the local model; throws NoPictures if it says it can't look at images. */
async function askLocal(base: string, model: string, prompt: string, images: { mediaType: string; data: string }[]): Promise<Record<string, unknown>> {
  const messages = [
    {
      role: 'user',
      content: images.length
        ? [{ type: 'text', text: prompt }, ...images.map((f) => ({ type: 'image_url', image_url: { url: `data:${f.mediaType};base64,${f.data}` } }))]
        : prompt,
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
        temperature: 0,
        ...(withFormat ? { response_format: { type: 'json_schema', json_schema: { name: 'character_sheet', schema: SHEET_SCHEMA, strict: true } } } : {}),
      }),
    })
  const noPics = (detail: string) => images.length > 0 && /image|vision|multimodal|missing data required/i.test(detail)
  let res: Response
  try {
    res = await post(true)
    if (res.status === 400) {
      const detail = await res.text().catch(() => '')
      if (noPics(detail)) throw new NoPictures(detail)
      res = await post(false)
    }
  } catch (err) {
    if (err instanceof NoPictures) throw err
    if (blockedAsMixedContent(base)) throw new Error('Safari blocks plain http:// addresses from this app. Use an https:// address (see the setup steps in Bot DM settings).')
    throw new Error(`Couldn’t reach the local AI at ${base}. Check it is running and the address in Bot DM settings.`)
  }
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 300)
    if (noPics(detail)) throw new NoPictures(detail)
    throw new Error(`The local AI answered ${res.status}: ${detail || res.statusText}`)
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string | null } }[] }
  const parsed = parseJsonReply(data.choices?.[0]?.message?.content ?? '')
  return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
}

/** An answer with nothing in it: the model most likely couldn't see the pictures. */
const blank = (a: Record<string, unknown>) => a.is_character_sheet === false || (!s(a.name) && !s(a.class) && !n(a.max_hp) && !n(a.armor_class))

/**
 * Any character sheet, read by a model on the user's own computer (Ollama, LM Studio…). Photos are
 * sent as pictures; PDFs as pictures of their pages plus their exact text. Models that can't see
 * pictures get the words read off them on the phone instead, so any model can do it.
 */
export async function scanWithLocal(url: string, model: string, files: SheetFile[], status: (text: string) => void = () => {}): Promise<ScanResult> {
  const base = baseUrl(url)
  const images: { mediaType: string; data: string; textKnown?: boolean }[] = []
  const texts: string[] = []
  for (const f of files) {
    if (f.kind === 'image') {
      images.push(f)
      continue
    }
    status('Opening the PDF…')
    const { openPdf, pdfText, renderPage } = await import('./sheet/pdf')
    const doc = await openPdf(f.data)
    const text = await pdfText(doc)
    if (text.trim()) texts.push(text)
    for (let p = 1; p <= Math.min(doc.numPages, 4); p++) {
      const { canvas } = await renderPage(doc, p, 1600)
      const u = canvas.toDataURL('image/jpeg', 0.85)
      images.push({ mediaType: 'image/jpeg', data: u.slice(u.indexOf(',') + 1), textKnown: text.trim().length >= 200 })
    }
  }
  const pdfHint = texts.length ? `\n\nThe text inside the PDF (exact; prefer it to the pictures):\n${texts.join('\n\n')}` : ''

  status(`Reading the sheet with your local AI (${model})… this can take a few minutes.`)
  let answer: Record<string, unknown> | null = null
  try {
    answer = await askLocal(base, model, LOCAL_PROMPT + pdfHint, images)
  } catch (err) {
    if (!(err instanceof NoPictures)) throw err
  }
  if (answer && !blank(answer)) return sheetToCharacter(answer)

  // The model can't see pictures (or saw nothing): read the words on the phone and send those.
  const toRead = images.filter((i) => !i.textKnown)
  if (!toRead.length && !texts.length) return sheetToCharacter(answer ?? {})
  const { browserOcr, fileGray } = await import('./sheet/ocr')
  const ocr = browserOcr(status)
  const pages: string[] = []
  for (const [i, img] of toRead.entries()) {
    status(`This model can’t see pictures, so the phone is reading the words first (page ${i + 1} of ${toRead.length})…`)
    pages.push((await ocr.plain(await fileGray(img.mediaType, img.data))).trim())
  }
  const ocrText = pages.filter(Boolean).length ? `\n\nThe words read off the pictures (by OCR, so expect slips; ticked boxes can't be seen):\n${pages.join('\n\n--- next page ---\n\n')}` : ''
  if (!ocrText && !pdfHint) throw new Error('No words could be read from those pictures. Try a sharper, brighter photo.')
  status(`Reading the sheet’s words with your local AI (${model})…`)
  const prompt = LOCAL_PROMPT.replace('These pictures are', 'The text below comes from') + pdfHint + ocrText
  return sheetToCharacter(await askLocal(base, model, prompt.slice(0, 60000), []))
}

/** Read a picked file, shrinking photos so they upload quickly and cost less. */
export async function readSheetFile(file: File, maxSide = 2000): Promise<SheetFile> {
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
