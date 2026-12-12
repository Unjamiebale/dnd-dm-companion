import { useState } from 'react'
import { useStore } from '../data/store'
import type { Entity } from '../data/types'
import { href } from '../router'
import type { SrdSpell } from '../srd/srd'
import { saveCharacter } from '../tools/party'
import { spellTarget } from '../tools/refFilters'
import { addSpellToText, hasSpell, levelLineLabel, spellClasses } from '../tools/spells'
import { errorText } from '../screens/common'

const text = (e: Entity, k: string) => (typeof e.fields[k] === 'string' ? (e.fields[k] as string) : '')

/** "Add to character": puts the spell on a character's Spells box, on the line for its level. */
export function AddSpell({ spell }: { spell: SrdSpell }) {
  const { campaigns, entities } = useStore()
  const target = spellTarget.use()
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const campaignName = new Map(campaigns.map((c) => [c.id, c.name]))
  // The character whose spell list was opened comes first, then the most recently changed.
  const characters = entities
    .filter((e) => e.kind === 'character' && campaignName.has(e.campaignId))
    .sort((a, b) => Number(b.id === target.id) - Number(a.id === target.id) || b.updatedAt - a.updatedAt)
  const [pick, setPick] = useState<string>('')
  if (!characters.length) return null
  const chosen = characters.find((c) => c.id === pick) ?? characters[0]
  const has = hasSpell(text(chosen, 'spells'), spell.name)
  const classes = spellClasses(text(chosen, 'class'))
  const offList = classes.length > 0 && !classes.some((c) => spell.classes.includes(c))
  const sheet = href({ name: 'entity', cid: chosen.campaignId, kind: 'character', id: chosen.id })
  const multiCampaign = new Set(characters.map((c) => c.campaignId)).size > 1

  async function add() {
    setBusy(true)
    setMessage(null)
    try {
      const spells = addSpellToText(text(chosen, 'spells'), spell.name, spell.level)
      await saveCharacter(chosen, { ...chosen.fields, spells })
      spellTarget.set({ id: chosen.id })
      setMessage({ ok: true, text: `Added ${spell.name} to ${chosen.name}’s ${spell.level === 0 ? 'cantrips' : `${levelLineLabel(spell.level)}-level spells`}.` })
    } catch (err) {
      setMessage({ ok: false, text: `Couldn’t save: ${errorText(err)}` })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card add-spell">
      <h3>Add to a character</h3>
      {characters.length > 1 && (
        <label className="field">
          <span className="field-label">Character</span>
          <select
            value={chosen.id}
            onChange={(e) => {
              setPick(e.target.value)
              setMessage(null)
            }}
          >
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {text(c, 'class') ? ` (${text(c, 'class')})` : ''}
                {multiCampaign ? ` · ${campaignName.get(c.campaignId)}` : ''}
              </option>
            ))}
          </select>
        </label>
      )}
      {has ? (
        <p className="notice ok">
          ✓ {spell.name} is on {chosen.name}’s sheet. <a href={sheet}>View sheet</a>
        </p>
      ) : (
        <>
          {offList && (
            <p className="muted">
              Not on the {classes.join(' or ')} spell list; add it anyway if a feat, subclass or item grants it.
            </p>
          )}
          <button type="button" className="btn" disabled={busy} onClick={add}>
            ➕ Add to {chosen.name}
          </button>
        </>
      )}
      {message && !message.ok && <p className="notice error">{message.text}</p>}
      {message?.ok && has && <p className="muted">{message.text}</p>}
    </section>
  )
}
