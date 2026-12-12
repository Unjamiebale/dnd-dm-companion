import { useState } from 'react'
import { abilityMod, hpOf, signed } from '../data/character'
import { useStore } from '../data/store'
import { saveCharacter } from '../tools/party'
import { hitDiceText, nextHitDie, shortRestFields, spendHitDie } from '../tools/rest'
import { rollHistory } from '../tools/rolls'
import { isPactMagic } from '../tools/slots'

/** A Short Rest for one character or the whole party: spend Hit Dice one at a time, then finish (Pact Magic comes back). */
export function ShortRest({ ids, onDone }: { ids: string[]; onDone: (message: string) => void }) {
  const { entities } = useStore()
  const people = ids.map((id) => entities.find((e) => e.id === id)).filter((e) => !!e)
  const [gains, setGains] = useState<Record<string, string[]>>({})
  const [busy, setBusy] = useState(false)

  async function spend(id: string) {
    const e = entities.find((x) => x.id === id)
    const r = e && spendHitDie(e)
    if (!e || !r) return
    setBusy(true)
    try {
      rollHistory.set([r.roll, ...rollHistory.get()].slice(0, 40))
      await saveCharacter(e, r.fields)
      setGains((g) => ({ ...g, [id]: [...(g[id] ?? []), `+${r.gained} (${r.roll.expr}: ${r.roll.total})`] }))
    } finally {
      setBusy(false)
    }
  }

  async function finish() {
    setBusy(true)
    try {
      const back: string[] = []
      for (const e of people) {
        if (!isPactMagic(e)) continue
        await saveCharacter(e, shortRestFields(e))
        back.push(e.name)
      }
      const healed = people.filter((e) => gains[e.id]?.length).map((e) => e.name)
      onDone(
        [
          people.length > 1 ? 'Short rest over.' : `${people[0]?.name ?? 'Short rest'}: short rest over.`,
          healed.length ? `Hit Dice spent by ${healed.join(', ')}.` : '',
          back.length ? `Pact Magic slots back for ${back.join(', ')}.` : '',
        ]
          .filter(Boolean)
          .join(' '),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="short-rest">
      <p className="hint">An hour of rest. Spend Hit Dice to heal: each rolls the die plus Constitution modifier.</p>
      {people.map((e) => {
        const { hp, max } = hpOf(e)
        const die = nextHitDie(e)
        const full = hp !== null && max !== null && hp >= max
        const con = abilityMod(e, 'Constitution')
        const dice = hitDiceText(e)
        return (
          <div key={e.id} className="rest-row">
            <div className="rest-who">
              <strong>{e.name}</strong>
              <span className="muted">
                {' '}
                {hp ?? '?'}/{max ?? '?'} HP
              </span>
              <div className="hint">{dice || 'No Hit Dice: set a class and level, or the Hit dice box (e.g. 3d10).'}</div>
              {gains[e.id]?.length ? <div className="rest-gains">{gains[e.id].join(', ')}</div> : null}
              {isPactMagic(e) && <div className="hint">Pact Magic slots come back when the rest is over.</div>}
            </div>
            <button type="button" className="btn small" disabled={busy || die === null || full} onClick={() => void spend(e.id)}>
              {full ? 'At full HP' : die === null ? 'No Hit Dice left' : `🎲 Spend a Hit Die (d${die}${con ? signed(con) : ''})`}
            </button>
          </div>
        )
      })}
      <button type="button" className="btn full" disabled={busy} onClick={() => void finish()}>
        ✅ Finish short rest
      </button>
    </div>
  )
}
