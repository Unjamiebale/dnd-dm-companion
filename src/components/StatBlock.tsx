import { Fragment } from 'react'
import { href } from '../router'
import { type SrdBlock, type SrdMonster, crLabel } from '../srd/srd'
import { abilityModOf } from '../tools/combat'
import { d20Expr } from '../tools/dice'
import { rollFromText } from '../tools/rolls'
import { RollText } from './RollText'

const ABILITIES = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']
const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`)

/** "Dex +3, Con +6" with each bonus tappable. */
function Bonuses({ text, kind, who }: { text: string; kind: string; who: string }) {
  return (
    <>
      {text.split(', ').map((part, i) => {
        const m = /^(.*) ([+-]\d+)$/.exec(part)
        return (
          <Fragment key={i}>
            {i > 0 && ', '}
            {m ? (
              <>
                {m[1]}{' '}
                <button type="button" className="rollable" onClick={() => rollFromText(`1d20${m[2]}`, `${who}: ${m[1]} ${kind}`)}>
                  {m[2]}
                </button>
              </>
            ) : (
              part
            )}
          </Fragment>
        )
      })}
    </>
  )
}

function Blocks({ title, blocks, who }: { title?: string; blocks?: SrdBlock[]; who: string }) {
  if (!blocks?.length) return null
  return (
    <section className="sb-section">
      {title && <h3>{title}</h3>}
      {blocks.map((b, i) => (
        <div key={i} className="sb-block">
          <p>
            <strong>
              <em>{b.n}.</em>
            </strong>{' '}
            <RollText text={b.d} label={`${who}: ${b.n.replace(/ \(.*\)$/, '')}`} />
          </p>
          {b.spells?.map((g) => (
            <p key={g.label} className="sb-spells">
              <em>{g.label}:</em>{' '}
              {g.list.map((s, j) => (
                <Fragment key={s.id + j}>
                  {j > 0 && ', '}
                  {s.id ? <a href={href({ name: 'refItem', section: 'spells', id: s.id })}>{s.name}</a> : s.name}
                </Fragment>
              ))}
            </p>
          ))}
        </div>
      ))}
    </section>
  )
}

export function StatBlock({ m }: { m: SrdMonster }) {
  const who = m.name
  const dexMod = abilityModOf(m.ab[1])
  return (
    <article className="statblock">
      <p className="sb-sub">
        {m.size} {m.type}, {m.align}
      </p>
      {m.ed === 2014 && <p className="hint">From the 2014 rules (SRD 5.1), which the 2024 SRD has no version of.</p>}
      <div className="sb-core">
        <div>
          <strong>AC</strong> {m.ac}
          {m.acNote && <span className="muted"> ({m.acNote})</span>}
        </div>
        <div>
          <strong>Initiative</strong>{' '}
          <button type="button" className="rollable" onClick={() => rollFromText(d20Expr(dexMod), `${who}: initiative`)}>
            {signed(dexMod)}
          </button>
        </div>
        <div>
          <strong>HP</strong> {m.hp}
          {m.hd && (
            <>
              {' ('}
              <button type="button" className="rollable" onClick={() => rollFromText(m.hd, `${who}: hit points`)}>
                {m.hd}
              </button>
              )
            </>
          )}
        </div>
        <div>
          <strong>Speed</strong> {m.speed}
        </div>
      </div>

      <div className="sb-abilities">
        {ABILITIES.map((a, i) => {
          const mod = abilityModOf(m.ab[i])
          return (
            <button key={a} type="button" className="sb-ability" onClick={() => rollFromText(d20Expr(mod), `${who}: ${a} check`)}>
              <span>{a}</span>
              <strong>{m.ab[i]}</strong>
              <small>{signed(mod)}</small>
            </button>
          )
        })}
      </div>

      <dl className="sb-lines">
        {m.saves && (
          <>
            <dt>Saving throws</dt>
            <dd>
              <Bonuses text={m.saves} kind="save" who={who} />
            </dd>
          </>
        )}
        {m.skills && (
          <>
            <dt>Skills</dt>
            <dd>
              <Bonuses text={m.skills} kind="check" who={who} />
            </dd>
          </>
        )}
        {m.vuln && (
          <>
            <dt>Vulnerabilities</dt>
            <dd>{m.vuln}</dd>
          </>
        )}
        {m.res && (
          <>
            <dt>Resistances</dt>
            <dd>{m.res}</dd>
          </>
        )}
        {m.imm && (
          <>
            <dt>Immunities</dt>
            <dd>{m.imm}</dd>
          </>
        )}
        {m.gear && (
          <>
            <dt>Gear</dt>
            <dd>{m.gear}</dd>
          </>
        )}
        <dt>Senses</dt>
        <dd>{m.senses}</dd>
        <dt>Languages</dt>
        <dd>{m.lang}</dd>
        <dt>CR</dt>
        <dd>
          {crLabel(m.cr)} (XP {m.xp.toLocaleString()}
          {m.xpLair ? `, or ${m.xpLair.toLocaleString()} in lair` : ''}; PB {signed(m.pb)})
        </dd>
      </dl>

      <Blocks title="Traits" blocks={m.traits} who={who} />
      <Blocks title="Actions" blocks={m.actions} who={who} />
      <Blocks title="Bonus actions" blocks={m.bonus} who={who} />
      <Blocks title="Reactions" blocks={m.reactions} who={who} />
      <Blocks title="Legendary actions" blocks={m.legendary} who={who} />
    </article>
  )
}
