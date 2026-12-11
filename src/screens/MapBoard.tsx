import { type PointerEvent, useEffect, useMemo, useRef, useState } from 'react'
import { saveEntity } from '../data/store'
import type { Entity, MapGrid, MapToken } from '../data/types'
import { useSrd } from '../srd/srd'
import { combatStore, hpState } from '../tools/combat'
import {
  MAX_SIZE,
  SQUARE_FT,
  TILES,
  distanceFt,
  freeSquare,
  initials,
  paint,
  pathTo,
  randomDungeon,
  reach,
  reviveGrid,
  sized,
  tileAt,
  tokenAt,
  walkSpeed,
  walledRoom,
} from '../tools/map'
import { partyOf } from '../tools/party'
import { persisted } from '../tools/persisted'
import { errorText } from './common'

type Mode = 'move' | 'paint' | 'tokens'
const COLORS = ['#e8c170', '#6fa8dc', '#9ccf86', '#c58be0', '#e0705a', '#f2f2f2']
const view = persisted('dmc.mapView', { cell: 30 })
const newId = () => Math.random().toString(36).slice(2, 10)

export function MapBoard({ entity, entities }: { entity: Entity; entities: Entity[] }) {
  const fields = entity.fields
  const [raw, setRaw] = useState<MapGrid>(() => sized(reviveGrid(fields.grid), fields.width, fields.height))
  // The form may have changed the size since; the board always matches the saved width and height.
  const grid = useMemo(() => sized(raw, fields.width, fields.height), [raw, fields.width, fields.height])
  const [mode, setMode] = useState<Mode>('move')
  const [brush, setBrush] = useState('#')
  const [selected, setSelected] = useState<string | null>(null)
  const [target, setTarget] = useState<number | null>(null)
  const [dash, setDash] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [label, setLabel] = useState('')
  const [color, setColor] = useState(COLORS[4])
  const { cell } = view.use()
  const combat = combatStore.use()
  const monsters = useSrd('monsters')
  const svg = useRef<SVGSVGElement>(null)
  const painting = useRef(false)

  // Save shortly after the last change, and straight away when leaving the map or the app.
  const saved = useRef(raw)
  const latest = useRef({ entity, raw })
  useEffect(() => {
    latest.current = { entity, raw }
  }, [entity, raw])
  // Reads only refs, so the same function works from any effect or event.
  const [flush] = useState(() => () => {
    const { entity: e, raw: g } = latest.current
    if (g === saved.current) return
    saved.current = g
    saveEntity({ id: e.id, campaignId: e.campaignId, kind: 'map', name: e.name, fields: { ...e.fields, grid: g } }).catch((err) =>
      setMessage(`Couldn't save the map: ${errorText(err)}`),
    )
  })
  useEffect(() => {
    const timer = setTimeout(flush, 400)
    return () => clearTimeout(timer)
  }, [raw, flush])
  useEffect(() => {
    const hidden = () => document.visibilityState === 'hidden' && flush()
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', flush)
    return () => {
      document.removeEventListener('visibilitychange', hidden)
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [flush])
  const change = (next: MapGrid | ((g: MapGrid) => MapGrid)) =>
    setRaw((prev) => {
      const g = sized(prev, fields.width, fields.height)
      return typeof next === 'function' ? next(g) : next
    })

  const combatant = (t: MapToken) =>
    t.ref?.kind === 'combatant'
      ? combat.combatants.find((c) => c.id === t.ref!.id)
      : t.ref?.kind === 'character'
        ? combat.combatants.find((c) => c.pc?.id === t.ref!.id)
        : undefined

  // When the combat tracker moves to someone on this map, pick their token and give them fresh movement.
  const activeToken = grid.tokens.find((t) => combatant(t)?.id === combat.activeId && combat.activeId)
  const activeId = activeToken?.id
  // Nothing picked by hand: follow whoever's turn it is.
  const selId = selected ?? activeId ?? null
  const token = grid.tokens.find((t) => t.id === selId) ?? null
  const turnKey = `${combat.round}:${combat.activeId}`
  const [seenTurn, setSeenTurn] = useState(turnKey)
  if (turnKey !== seenTurn) {
    setSeenTurn(turnKey)
    if (activeId) {
      setSelected(activeId)
      setTarget(null)
      setDash(false)
      change((g) => ({ ...g, tokens: g.tokens.map((t) => (t.id === activeId ? { ...t, used: 0 } : t)) }))
    }
  }

  const budget = token ? Math.max(0, token.speed * (dash ? 2 : 1) - token.used) : 0
  const r = useMemo(() => (token && mode === 'move' ? reach(grid, token, budget) : null), [grid, token, budget, mode])
  const path = r && target !== null ? pathTo(r, target) : []

  const cellOf = (ev: { clientX: number; clientY: number }) => {
    const box = svg.current!.getBoundingClientRect()
    const x = Math.floor((ev.clientX - box.left) / cell)
    const y = Math.floor((ev.clientY - box.top) / cell)
    return x >= 0 && y >= 0 && x < grid.w && y < grid.h ? { x, y } : null
  }

  function tap(x: number, y: number) {
    const here = tokenAt(grid, x, y)
    const i = y * grid.w + x
    setMessage(null)
    if (mode === 'tokens') {
      if (here) return setSelected(here.id === selId ? null : here.id)
      if (token && tileAt(grid, x, y).cost !== null) {
        change({ ...grid, tokens: grid.tokens.map((t) => (t.id === token.id ? { ...t, x, y } : t)) })
      }
      return
    }
    // Move mode
    if (here && here.id !== selId) {
      setSelected(here.id)
      setTarget(null)
      return
    }
    if (!token) return
    if (here?.id === token.id) {
      setSelected(null)
      setTarget(null)
      return
    }
    const cost = r?.cost.get(i)
    if (cost === undefined) {
      setTarget(null)
      setMessage(
        tileAt(grid, x, y).cost === null
          ? 'Nobody can stand there.'
          : `Too far: ${distanceFt(token, { x, y })} ft away in a straight line, and ${token.label} has ${budget} ft of movement left.`,
      )
      return
    }
    if (target !== i) {
      setTarget(i)
      return
    }
    change({ ...grid, tokens: grid.tokens.map((t) => (t.id === token.id ? { ...t, x, y, used: t.used + cost } : t)) })
    setTarget(null)
    setMessage(`${token.label} moved ${cost} ft.`)
  }

  function onPointerDown(ev: PointerEvent<SVGSVGElement>) {
    if (mode !== 'paint') return
    const at = cellOf(ev)
    if (!at) return
    painting.current = true
    ev.currentTarget.setPointerCapture(ev.pointerId)
    change((g) => paint(g, at.x, at.y, brush))
  }
  function onPointerMove(ev: PointerEvent<SVGSVGElement>) {
    if (!painting.current) return
    const at = cellOf(ev)
    if (at) change((g) => paint(g, at.x, at.y, brush))
  }
  const onPointerUp = () => (painting.current = false)

  function addTokens(list: Omit<MapToken, 'x' | 'y' | 'id' | 'used'>[]) {
    let g = grid
    let added = 0
    for (const t of list) {
      const spot = freeSquare(g, Math.floor(g.w / 2), Math.floor(g.h / 2))
      if (!spot) break
      g = { ...g, tokens: [...g.tokens, { ...t, ...spot, id: newId(), used: 0 }] }
      added++
    }
    change(g)
    setMessage(added ? `Added ${added} token${added === 1 ? '' : 's'}. Tap one, then tap a square to place it.` : 'There’s no free square left.')
  }

  const party = partyOf(entity.campaignId, entities)
  const placed = new Set(grid.tokens.map((t) => `${t.ref?.kind}:${t.ref?.id}`))
  const newParty = party.filter((p) => !placed.has(`character:${p.id}`))
  const newFoes = combat.combatants.filter((c) => !c.pc && !placed.has(`combatant:${c.id}`))
  const foeSpeed = (srdId?: string, mid?: string) => {
    if (mid) return walkSpeed(entities.find((e) => e.id === mid)?.fields.speed)
    return walkSpeed(monsters.data?.find((m) => m.id === srdId)?.speed)
  }

  const W = grid.w * cell
  const H = grid.h * cell
  const pathPoints = path.map((i) => `${(i % grid.w) * cell + cell / 2},${Math.floor(i / grid.w) * cell + cell / 2}`).join(' ')

  return (
    <section className="map-board">
      <div className="segmented" role="group" aria-label="Map mode">
        {(
          [
            ['move', '🏃 Move'],
            ['paint', '🖌️ Draw'],
            ['tokens', '♟️ Tokens'],
          ] as const
        ).map(([m, l]) => (
          <button
            key={m}
            type="button"
            className={mode === m ? 'on' : ''}
            aria-pressed={mode === m}
            onClick={() => {
              setMode(m)
              setTarget(null)
              setMessage(null)
            }}
          >
            {l}
          </button>
        ))}
      </div>

      {mode === 'paint' && (
        <div className="tile-palette" role="group" aria-label="Tile">
          {TILES.map((t) => (
            <button key={t.ch} type="button" className={brush === t.ch ? 'tile-btn on' : 'tile-btn'} aria-pressed={brush === t.ch} onClick={() => setBrush(t.ch)}>
              <span className="swatch" style={{ background: t.color }}>
                {t.mark}
              </span>
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="map-status">
        {mode === 'move' &&
          (token ? (
            <>
              <strong>{token.label}</strong>: {budget} ft left
              {target !== null && r?.cost.has(target) && (
                <>
                  {' '}
                  · path <strong>{r.cost.get(target)} ft</strong>, tap again to move
                </>
              )}
            </>
          ) : grid.tokens.length ? (
            'Tap a token to see where it can move.'
          ) : (
            'Add tokens in ♟️ Tokens.'
          ))}
        {mode === 'paint' && `Tap or drag to draw ${TILES.find((t) => t.ch === brush)?.label.toLowerCase()}.`}
        {mode === 'tokens' && (token ? `Tap a square to put ${token.label} there.` : 'Tap a token to pick it up.')}
      </div>

      <div className="map-scroll">
        <svg
          ref={svg}
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          className={`map-svg ${mode}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={(ev) => {
            if (mode === 'paint') return
            const at = cellOf(ev)
            if (at) tap(at.x, at.y)
          }}
          role="img"
          aria-label={`Battle map, ${grid.w} by ${grid.h} squares`}
        >
          {Array.from({ length: grid.w * grid.h }, (_, i) => {
            const x = i % grid.w
            const y = Math.floor(i / grid.w)
            const t = tileAt(grid, x, y)
            return (
              <g key={i}>
                <rect x={x * cell} y={y * cell} width={cell} height={cell} fill={t.color} className="sq" />
                {t.mark && cell >= 22 && (
                  <text x={x * cell + cell / 2} y={y * cell + cell / 2} className="mark" fontSize={cell * 0.5}>
                    {t.mark}
                  </text>
                )}
              </g>
            )
          })}
          {r &&
            [...r.cost.keys()].map((i) => (
              <rect key={`r${i}`} x={(i % grid.w) * cell} y={Math.floor(i / grid.w) * cell} width={cell} height={cell} className="reach" />
            ))}
          {path.length > 1 && <polyline points={pathPoints} className="path" strokeWidth={Math.max(2, cell / 8)} />}
          {target !== null && r?.cost.has(target) && (
            <text x={(target % grid.w) * cell + cell / 2} y={Math.floor(target / grid.w) * cell + cell / 2} className="cost" fontSize={cell * 0.38}>
              {r.cost.get(target)}
            </text>
          )}
          {grid.tokens.map((t) => {
            const c = combatant(t)
            const down = c ? hpState(c) === 'down' : false
            const on = t.id === selId
            return (
              <g key={t.id} className={down ? 'token down' : 'token'}>
                {t.id === activeId && <circle cx={t.x * cell + cell / 2} cy={t.y * cell + cell / 2} r={cell * 0.5} className="turn-ring" />}
                <circle cx={t.x * cell + cell / 2} cy={t.y * cell + cell / 2} r={cell * 0.4} fill={t.color} className={on ? 'chip-c on' : 'chip-c'} />
                <text x={t.x * cell + cell / 2} y={t.y * cell + cell / 2} className="token-text" fontSize={cell * 0.34}>
                  {down ? '✖' : initials(t.label)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="map-tools">
        <div className="btn-row">
          <button type="button" className="btn small secondary" aria-label="Zoom out" onClick={() => view.set({ cell: Math.max(16, cell - 6) })}>
            −
          </button>
          <button type="button" className="btn small secondary" aria-label="Zoom in" onClick={() => view.set({ cell: Math.min(60, cell + 6) })}>
            +
          </button>
          {mode === 'move' && token && (
            <>
              <button type="button" className={dash ? 'btn small' : 'btn small secondary'} aria-pressed={dash} onClick={() => (setDash(!dash), setTarget(null))}>
                💨 Dash
              </button>
              <button
                type="button"
                className="btn small secondary"
                onClick={() => {
                  change({ ...grid, tokens: grid.tokens.map((t) => (t.id === token.id ? { ...t, used: 0 } : t)) })
                  setDash(false)
                }}
              >
                ↺ New turn
              </button>
            </>
          )}
        </div>
        {message && <p className="notice ok">{message}</p>}
        {mode === 'move' && (
          <p className="hint">
            Each square is {SQUARE_FT} ft; diagonals cost the same. Rubble, water, trees and squares with other creatures cost double. The
            current combat turn is picked automatically.
          </p>
        )}

        {mode === 'paint' && (
          <div className="btn-row">
            <button type="button" className="btn small secondary" onClick={() => confirm('Replace the map with a room with walls round it?') && change(placeAll({ ...walledRoom(grid.w, grid.h), tokens: grid.tokens }))}>
              ▢ Walled room
            </button>
            <button type="button" className="btn small secondary" onClick={() => confirm('Replace the map with a random dungeon?') && change(placeAll({ ...randomDungeon(grid.w, grid.h), tokens: grid.tokens }))}>
              ✨ Random dungeon
            </button>
            <button type="button" className="btn small secondary" onClick={() => confirm('Clear the whole map to floor?') && change({ ...grid, tiles: '.'.repeat(grid.w * grid.h) })}>
              Clear
            </button>
          </div>
        )}

        {mode === 'tokens' && (
          <>
            <div className="btn-row">
              <button
                type="button"
                className="btn small"
                disabled={!newParty.length}
                onClick={() => addTokens(newParty.map((p) => ({ label: p.name, color: COLORS[0], speed: walkSpeed(p.fields.speed), ref: { kind: 'character', id: p.id } })))}
              >
                + Party ({newParty.length})
              </button>
              <button
                type="button"
                className="btn small"
                disabled={!newFoes.length}
                onClick={() =>
                  addTokens(newFoes.map((c) => ({ label: c.name, color: COLORS[4], speed: foeSpeed(c.srdId, c.monster?.id), ref: { kind: 'combatant', id: c.id } })))
                }
              >
                + From combat ({newFoes.length})
              </button>
            </div>
            <div className="token-add">
              <input aria-label="Token name" placeholder="Token name, e.g. Barrel" value={label} onChange={(e) => setLabel(e.target.value)} />
              <div className="colors" role="group" aria-label="Colour">
                {COLORS.map((c) => (
                  <button key={c} type="button" className={c === color ? 'color on' : 'color'} style={{ background: c }} aria-label={`Colour ${c}`} aria-pressed={c === color} onClick={() => setColor(c)} />
                ))}
              </div>
              <button
                type="button"
                className="btn small secondary"
                disabled={!label.trim()}
                onClick={() => {
                  addTokens([{ label: label.trim(), color, speed: 30 }])
                  setLabel('')
                }}
              >
                Add
              </button>
            </div>
            {grid.tokens.length > 0 && (
              <ul className="token-list">
                {grid.tokens.map((t) => (
                  <li key={t.id} className={t.id === selId ? 'on' : ''}>
                    <button type="button" className="token-name" onClick={() => setSelected(t.id === selId ? null : t.id)}>
                      <span className="dot" style={{ background: t.color }} /> {t.label}
                    </button>
                    <label className="speed">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        aria-label={`${t.label} speed in feet`}
                        value={t.speed}
                        onChange={(e) => change({ ...grid, tokens: grid.tokens.map((x) => (x.id === t.id ? { ...x, speed: Math.max(0, Math.trunc(Number(e.target.value)) || 0) } : x)) })}
                      />
                      ft
                    </label>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Remove ${t.label}`}
                      onClick={() => {
                        change({ ...grid, tokens: grid.tokens.filter((x) => x.id !== t.id) })
                        if (selected === t.id) setSelected(null)
                      }}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        <p className="hint">
          {grid.w} × {grid.h} squares ({grid.w * SQUARE_FT} × {grid.h * SQUARE_FT} ft). Change the size with Edit (up to {MAX_SIZE}).
        </p>
      </div>
    </section>
  )
}

/** After a new layout, move any token left inside a wall to the nearest open square. */
function placeAll(g: MapGrid): MapGrid {
  let out: MapGrid = { ...g, tokens: [] }
  for (const t of g.tokens) {
    const ok = tileAt(out, t.x, t.y).cost !== null && !tokenAt(out, t.x, t.y)
    const spot = ok ? { x: t.x, y: t.y } : freeSquare(out, t.x, t.y)
    if (spot) out = { ...out, tokens: [...out.tokens, { ...t, ...spot }] }
  }
  return out
}
