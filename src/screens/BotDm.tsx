import { useEffect, useRef, useState } from 'react'
import { NotFound } from '../components/NotFound'
import { RulesText } from '../components/RulesText'
import { MicButton, SpeakButton } from '../components/Speech'
import { appendText, canSpeak, speak, speechPrefs, stopSpeaking, unlockSpeech } from '../tools/speech'
import { TopBar } from '../components/TopBar'
import { activeTurn, checkMode, checkTargets, rollCheck, type CheckRoll } from '../bot/tools'
import { advance, begin, forgetNote, newChapter, resolveCheck, say, useBusy } from '../bot/engine'
import { awaitingReply, pendingCalls } from '../bot/history'
import { currentChoices } from '../bot/scripted'
import { CLAUDE_MODELS, botSettings, clearLog, modeReady, useLog } from '../bot/store'
import { useOnline } from '../tools/offline'
import type { BotEntry, Card, ToolCall } from '../bot/types'
import { href } from '../router'
import { combatStore } from '../tools/combat'
import { partyOf } from '../tools/party'
import { useCampaign } from './common'

const MODE_LABEL = { scripted: 'Scripted (offline)', claude: 'Claude AI', local: 'Local AI' } as const

export function BotDm({ cid }: { cid: string }) {
  const { campaign, entities } = useCampaign(cid)
  const log = useLog(cid)
  const busy = useBusy(cid)
  const settings = botSettings.use()
  const online = useOnline()
  combatStore.use() // re-render when the fight changes, for the turn banner
  const [text, setText] = useState('')
  const [who, setWho] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)

  const count = log.entries.length
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' })
  }, [count, busy])

  // Read new DM replies aloud when that's switched on (not the old ones when the page opens).
  const speech = speechPrefs.use()
  const lastDm = [...log.entries].reverse().find((e) => e.t === 'dm' && e.text)
  const lastDmId = lastDm?.id ?? ''
  const seenDm = useRef(lastDmId)
  useEffect(() => {
    if (lastDmId === seenDm.current) return
    seenDm.current = lastDmId
    if (speech.autoRead && lastDm?.t === 'dm') speak(lastDm.text)
  }, [lastDmId, lastDm, speech.autoRead])
  useEffect(() => stopSpeaking, [])

  if (!campaign) return <NotFound what="campaign" />

  const party = partyOf(cid, entities)
  const pending = pendingCalls(log.entries)
  const choices = busy || pending.length ? [] : currentChoices(log.entries)
  const notReady = modeReady(settings)
  // The offline bot's dice rolls and fights speak for themselves: nothing more is owed after them.
  const lastReal = [...log.entries].reverse().find((e) => e.t !== 'error')
  const toolDone = settings.mode === 'scripted' && lastReal?.t === 'result' && lastReal.name !== 'ask_check'
  const stuck = !busy && !pending.length && !toolDone && awaitingReply(log.entries) && log.entries.length > 0
  const turn = activeTurn()
  const model = settings.mode === 'claude' ? CLAUDE_MODELS.find((m) => m.id === settings.claudeModel)?.label : settings.mode === 'local' ? settings.localModel : ''

  const send = (t: string) => {
    if (!t.trim()) return
    if (speech.autoRead) unlockSpeech()
    setText('')
    void say(cid, who, t)
  }

  return (
    <>
      <TopBar
        back={{ name: 'campaign', cid }}
        title="Bot DM"
        action={
          <a className="link-btn" href={href({ name: 'botSettings' })}>
            Settings
          </a>
        }
      />
      <main className="page bot">
        <p className="bot-mode muted">
          🤖 {MODE_LABEL[settings.mode]}
          {model ? ` · ${model}` : ''}
          {canSpeak() && (
            <button
              type="button"
              className={speech.autoRead ? 'chip on read-toggle' : 'chip read-toggle'}
              aria-pressed={speech.autoRead}
              onClick={() => {
                if (speech.autoRead) stopSpeaking()
                else unlockSpeech()
                speechPrefs.set({ ...speech, autoRead: !speech.autoRead })
              }}
            >
              🔊 Read aloud {speech.autoRead ? 'on' : 'off'}
            </button>
          )}
        </p>
        {!online && settings.mode !== 'scripted' && (
          <p className="notice error">
            📴 The phone is offline, so the {MODE_LABEL[settings.mode]} can’t answer.{' '}
            <button type="button" className="btn small secondary" onClick={() => botSettings.set({ ...settings, mode: 'scripted' })}>
              Use the offline bot
            </button>
          </p>
        )}
        {notReady && (
          <p className="notice error">
            {notReady} <a href={href({ name: 'botSettings' })}>Open settings</a>
          </p>
        )}

        {log.entries.length === 0 ? (
          <div className="empty">
            <p>
              The Bot DM runs the game for you: it describes the world, plays the people in it, asks for checks and runs the fights, using this
              campaign’s party, combat tracker{campaign.adventure ? ' and adventure' : ''}.
            </p>
            {party.length === 0 && (
              <p className="hint">
                Tip: add your characters on the <a href={href({ name: 'list', cid, kind: 'character' })}>Party page</a> first, so the bot knows who is
                playing.
              </p>
            )}
            <button
              type="button"
              className="btn"
              disabled={busy || !!notReady}
              onClick={() => {
                if (speech.autoRead) unlockSpeech()
                void begin(cid)
              }}
            >
              Begin the story
            </button>
          </div>
        ) : (
          <div className="chat" aria-live="polite">
            {log.entries.map((e) => (
              <EntryView key={e.id} e={e} cid={cid} />
            ))}
            {busy && <p className="bubble dm typing">The DM is thinking…</p>}
            {pending.map((call) => (
              <CheckPrompt key={call.id} cid={cid} call={call} />
            ))}
            {stuck && (
              <button type="button" className="btn small secondary" onClick={() => void advance(cid)}>
                ↻ Try again
              </button>
            )}
            {choices.length > 0 && (
              <div className="choices">
                {choices.map((c) => (
                  <button key={c.label} type="button" className="choice" onClick={() => send(c.label)}>
                    {c.label}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottom} className="chat-end" />
          </div>
        )}

        {log.entries.length > 0 && (
          <div className="composer">
            {turn && <p className="turn-banner">⚔️ {turn}</p>}
            {party.length > 0 && (
              <div className="speaker" role="group" aria-label="Who is speaking">
                {[{ id: '', name: 'Table' }, ...party].map((p) => (
                  <button key={p.id || 'table'} type="button" className={who === p.name || (!who && !p.id) ? 'chip on' : 'chip'} onClick={() => setWho(p.id ? p.name : '')}>
                    {p.name}
                  </button>
                ))}
              </div>
            )}
            <form
              className="say"
              onSubmit={(ev) => {
                ev.preventDefault()
                send(text)
              }}
            >
              <MicButton disabled={busy || pending.length > 0} onText={(w) => setText((t) => appendText(t, w))} />
              <textarea
                rows={2}
                placeholder={pending.length ? 'Roll the check above first…' : who ? `What does ${who} do?` : 'What do you do?'}
                value={text}
                disabled={busy || pending.length > 0}
                onChange={(ev) => setText(ev.target.value)}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' && !ev.shiftKey) {
                    ev.preventDefault()
                    send(text)
                  }
                }}
              />
              <button type="submit" className="btn" disabled={busy || pending.length > 0 || !text.trim()}>
                Send
              </button>
            </form>
          </div>
        )}

        {log.entries.length > 0 && (
          <details className="card fold bot-tools">
            <summary>Story tools</summary>
            <Notes cid={cid} memory={log.memory} />
            <p className="hint">
              A new chapter keeps the AI quick and cheap in long games: it writes a summary into its notes, then starts fresh from there.
            </p>
            <button type="button" className="btn small" disabled={busy} onClick={() => void newChapter(cid)}>
              📖 Start a new chapter
            </button>
            <div className="confirm">
              {confirmClear ? (
                <>
                  <p className="warn">Delete this campaign’s whole story log and the DM’s notes? Characters, combat and the adventure stay as they are.</p>
                  <button type="button" className="btn small danger" onClick={() => (clearLog(cid), setConfirmClear(false))}>
                    Delete the story
                  </button>{' '}
                  <button type="button" className="btn small secondary" onClick={() => setConfirmClear(false)}>
                    Keep it
                  </button>
                </>
              ) : (
                <button type="button" className="btn small danger" onClick={() => setConfirmClear(true)}>
                  Start over…
                </button>
              )}
            </div>
            <p className="hint">The story is kept on this phone only and isn’t in backups.</p>
          </details>
        )}
      </main>
    </>
  )
}

function EntryView({ e, cid }: { e: BotEntry; cid: string }) {
  switch (e.t) {
    case 'chapter':
      return <p className="chapter-mark">— {e.title} —</p>
    case 'player':
      return (
        <div className="bubble player">
          {e.who && <span className="who">{e.who}</span>}
          <p>{e.text}</p>
        </div>
      )
    case 'dm':
      return e.text ? (
        <div className="bubble dm">
          <RulesText text={e.text} label="Bot DM" />
          <SpeakButton text={e.text} />
        </div>
      ) : null
    case 'result':
      return e.card ? <CardView card={e.card} cid={cid} /> : null
    case 'event':
      return <p className="bot-card event">🏁 {e.text}</p>
    case 'error':
      return <p className="notice error">{e.text}</p>
  }
}

function CardView({ card, cid }: { card: Card; cid: string }) {
  if (card.kind === 'roll') {
    return (
      <p className="bot-card">
        🎲 {card.label ? `${card.label}: ` : ''}
        <strong>{card.total}</strong> <span className="muted">({card.detail.replace(/~(\d+)~/g, '$1 dropped')})</span>
      </p>
    )
  }
  if (card.kind === 'check') {
    return (
      <div className="bot-card">
        {card.lines.map((l, i) => (
          <p key={i}>🎯 {l}</p>
        ))}
      </div>
    )
  }
  const link =
    card.link === 'combat'
      ? { url: href({ name: 'combat' }), label: 'Open tracker ›' }
      : card.link === 'map' && card.mapId
        ? { url: href({ name: 'entity', cid, kind: 'map', id: card.mapId }), label: 'Open map ›' }
        : null
  return (
    <p className="bot-card">
      {card.text} {link && <a href={link.url}>{link.label}</a>}
    </p>
  )
}

/** The players roll a check the DM asked for, each on their own button (or type in a real die). */
function CheckPrompt({ cid, call }: { cid: string; call: ToolCall }) {
  const targets = checkTargets(cid, call.input)
  const [rolls, setRolls] = useState<CheckRoll[]>([])
  const [typed, setTyped] = useState<Record<string, string>>({})
  const reason = typeof call.input.reason === 'string' ? call.input.reason : ''
  const check = typeof call.input.check === 'string' ? call.input.check : 'Check'
  const dc = typeof call.input.dc === 'number' ? call.input.dc : null
  const mode = checkMode(call.input)
  const single = targets.length === 1
  const done = (list: CheckRoll[]) => void resolveCheck(cid, call.id, call.input, targets, list)

  const rolled = (name: string) => rolls.find((r) => r.name === name)
  const add = (r: CheckRoll) => {
    const next = [...rolls.filter((x) => x.name !== r.name), r]
    setRolls(next)
    if (single || next.length === targets.length) done(next)
  }

  return (
    <section className="card check-prompt">
      <h3>
        🎲 {check}
        {dc !== null && <span className="dc">DC {dc}</span>}
      </h3>
      {reason && <p className="muted">{reason}</p>}
      {mode !== 'normal' && <p className="hint">Roll with {mode === 'adv' ? 'Advantage' : 'Disadvantage'}.</p>}
      <ul className="check-list">
        {targets.map((t) => {
          const r = rolled(t.name)
          return (
            <li key={t.name}>
              <span className="row-main">
                <span>{t.name}</span>
                <span className="row-sub">
                  {t.label} {t.bonus >= 0 ? `+${t.bonus}` : t.bonus}
                </span>
              </span>
              {r ? (
                <strong className="check-total">{r.total}</strong>
              ) : (
                <>
                  <input
                    className="d20-input"
                    inputMode="numeric"
                    aria-label={`${t.name}’s own d20 roll`}
                    placeholder="d20"
                    value={typed[t.name] ?? ''}
                    onChange={(ev) => setTyped({ ...typed, [t.name]: ev.target.value.replace(/\D/g, '').slice(0, 2) })}
                  />
                  {typed[t.name] && Number(typed[t.name]) >= 1 && Number(typed[t.name]) <= 20 ? (
                    <button type="button" className="btn small" onClick={() => add({ name: t.name, d20: Number(typed[t.name]), total: Number(typed[t.name]) + t.bonus })}>
                      Use
                    </button>
                  ) : (
                    <button type="button" className="btn small" onClick={() => add(rollCheck(t, mode, reason))}>
                      Roll
                    </button>
                  )}
                </>
              )}
            </li>
          )
        })}
      </ul>
      <p className="hint">Tap Roll, or type the number on your own d20 (before the bonus).</p>
      <div className="check-actions">
        {!single && rolls.length > 0 && rolls.length < targets.length && (
          <button type="button" className="btn small" onClick={() => done(rolls)}>
            Done ({rolls.length} rolled)
          </button>
        )}
        {rolls.length === 0 && (
          <button type="button" className="btn small secondary" onClick={() => done([])}>
            Skip
          </button>
        )}
      </div>
    </section>
  )
}

function Notes({ cid, memory }: { cid: string; memory: string[] }) {
  return (
    <>
      <h3>The DM’s notes</h3>
      {memory.length === 0 ? (
        <p className="hint">None yet. The AI saves notes here as the story goes on.</p>
      ) : (
        <ul className="bot-notes">
          {memory.map((m, i) => (
            <li key={i}>
              <span>{m}</span>
              <button type="button" aria-label="Forget this note" onClick={() => forgetNote(cid, i)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
