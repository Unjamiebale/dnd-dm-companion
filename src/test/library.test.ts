import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { answer } from '../bot/answers'
import { askRules } from '../bot/rulesAsk'
import { excerpt, searchRules, tokens } from '../bot/rulesSearch'
import { loadLibrary, loadLibraryIndex, loadRules, loadSrd } from '../srd/srd'

// The app fetches public/srd/…; here fetch reads the same files from disk.
vi.stubGlobal('fetch', async (url: string) => {
  const path = String(url).replace(/^.*\/srd\//, 'public/srd/')
  try {
    return new Response(readFileSync(path, 'utf8'))
  } catch {
    return new Response('missing', { status: 404 })
  }
})

describe('the rules', () => {
  it('has every chapter of SRD 5.2.1, the glossary one page per term, with unique ids', async () => {
    const r = await loadRules()
    expect(r.chapters.map((c) => c.id)).toEqual(
      expect.arrayContaining(['playing', 'glossary', 'creation', 'classes', 'origins', 'feats', 'equipment', 'spellcasting', 'magic-items', 'monsters', 'toolbox']),
    )
    const ids = r.sections.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    const glossary = r.sections.filter((s) => s.ch === 'glossary').map((s) => s.t)
    expect(glossary).toEqual(expect.arrayContaining(['Grappled [Condition]', 'Opportunity Attacks', 'Weapon Attack']))
    expect(glossary.length).toBeGreaterThan(140)
    for (const s of r.sections) expect(s.x.trim().length, s.id).toBeGreaterThan(0)
    // No page should be enormous on a phone.
    expect(Math.max(...r.sections.filter((s) => !s.src).map((s) => s.x.length))).toBeLessThan(8000)
  })

  it('adds the library’s feats, species and backgrounds as extra chapters', async () => {
    const r = await loadRules()
    expect(r.chapters.map((c) => c.id)).toEqual(expect.arrayContaining(['more-feats', 'more-species', 'more-backgrounds']))
    expect(r.sections.filter((s) => s.ch.startsWith('more-')).every((s) => s.src)).toBe(true)
  })
})

describe('the library', () => {
  it('lists its sources with their licences, and every file it names exists', async () => {
    const index = await loadLibraryIndex()
    expect(index.sources.length).toBeGreaterThan(10)
    for (const s of index.sources) expect(s.licenses.length, s.key).toBeGreaterThan(0)
    const ogl = index.sources.filter((s) => s.licenses.some((l) => /open game/i.test(l)) && !s.licenses.some((l) => /creative commons/i.test(l)))
    for (const s of ogl) expect(s.copyright, `${s.key} needs its OGL section 15 notice`).toBeTruthy()
    for (const f of Object.values(index.files).flat()) expect(() => readFileSync(`public/srd/library/${f}`), f).not.toThrow()
    // Each file fits the offline cache (Workbox skips files over 2 MB).
    for (const f of Object.values(index.files).flat()) expect(readFileSync(`public/srd/library/${f}`).length, f).toBeLessThan(2_000_000)
    expect(index.sources.some((s) => s.key === 'srd-2024' || s.key === 'tob')).toBe(false)
  })

  it('puts the core rules first, has no clashing ids, and labels every extra', async () => {
    for (const kind of ['monsters', 'spells', 'items'] as const) {
      const [own, all] = await Promise.all([loadSrd(kind), loadLibrary(kind)])
      expect(all.slice(0, own.length)).toEqual(own)
      expect(all.length).toBeGreaterThan(own.length + 500)
      const ids = all.map((x) => x.id)
      expect(new Set(ids).size, kind).toBe(ids.length)
      expect(all.slice(own.length).every((x) => x.src)).toBe(true)
    }
  })

  it('turns Open5e monsters into full stat blocks', async () => {
    const all = await loadLibrary('monsters')
    const extra = all.filter((m) => m.src)
    for (const m of extra) {
      expect(m.ab, m.id).toHaveLength(6)
      expect(Number.isFinite(m.cr) && m.hp > 0 && m.ac > 0, m.id).toBe(true)
    }
    expect(extra.filter((m) => m.actions?.length).length / extra.length).toBeGreaterThan(0.8)
  })
})

describe('the rules bot', () => {
  it('reads table talk the way the rules are written', () => {
    expect(tokens('my hp and AC', true)).toEqual(['hit', 'point', 'armor', 'clas'])
    expect(tokens('grappled grappling grapple')).toEqual(['grappl', 'grappl', 'grappl'])
    expect(tokens('rage raging')).toEqual(['rag', 'rag'])
  })

  it.each([
    ['What happens when I drop to 0 hp?', 'Dropping to 0 Hit Points'],
    ['what does the dodge action do', 'Dodge [Action]'],
    ['can I take two reactions in a round?', 'Reaction'],
    ['how does sneak attack work', 'Level 1: Sneak Attack'],
    ['how much can I carry', 'Carrying Capacity'],
    ['what does heavily obscured mean', 'Heavily Obscured'],
    ['how does an opportunity attack work', 'Opportunity Attacks'],
    ['can I ready a spell?', 'Ready [Action]'],
    ['how does underwater combat work', 'Underwater Combat'],
  ])('finds the rule for “%s”', async (q, title) => {
    const [top] = await searchRules(q)
    expect(top.section.t).toBe(title)
  })

  it('answers with the rule, a quick summary, and look-ups from the whole library', async () => {
    const grapple = await askRules('How does grappling work?')
    expect(grapple.quick?.title).toBe('Grappling')
    expect(grapple.passages[0].section.ch).toBe('glossary')
    const fireball = await askRules('What does Fireball do?')
    expect(fireball.lookup).toMatchObject({ section: 'spells', name: 'Fireball' })
    // Not in the SRD, but in the Tome of Beasts.
    const extra = await askRules('What is a Clockwork Watchman?')
    expect(extra.lookup?.section).toBe('monsters')
    expect(extra.lookup?.id).toMatch(/_/)
    const junk = await askRules('zzz qqq')
    expect(junk.passages).toEqual([])
  })

  it('trims long passages at a sentence', () => {
    const t = 'One sentence here. '.repeat(60)
    const e = excerpt(t, 200)
    expect(e.length).toBeLessThan(210)
    expect(e.endsWith('here. …') || e.endsWith('here. …'.trim())).toBe(true)
  })
})

describe('the campaign Bot DM', () => {
  it('quotes the rulebook for rules questions it has no summary for', async () => {
    const ctx = { cid: 'none', rng: () => 1, who: '', people: [] }
    const a = await answer(ctx, 'How does weapon mastery work?')
    expect(a?.text).toMatch(/^📖 From the rules, \*\*.*Mastery/)
    // Its own short summaries still come first.
    expect((await answer(ctx, 'Can I take two reactions in a round?'))?.text).toMatch(/^\*\*Reactions\*\*/)
    // A story question isn't a rules question.
    expect(await answer(ctx, 'What is in the chest here?')).toBeUndefined()
  })
})
