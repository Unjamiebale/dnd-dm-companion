import { type PointerEvent, type ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react'
import { saveEntity } from '../data/store'
import type { Entity, MapGrid, MapNote, MapToken } from '../data/types'
import { useLibrary } from '../srd/srd'
import { combatStore, hpState } from '../tools/combat'
import {
  MAX_SIZE,
  SQUARE_FT,
  TILES,
  TILE_GROUPS,
  distanceFt,
  floodFill,
  fogAll,
  fogged,
  freeSquare,
  initials,
  nextNoteLabel,
  noteAt,
  paint,
  paintRect,
  paintRoom,
  pathTo,
  playerGrid,
  randomDungeon,
  reach,
  reviveGrid,
  setFog,
  sized,
  sortedNotes,
  tileAt,
  tileDef,
  walkSpeed,
  walledRoom,
} from '../tools/map'
import { combatantOf, turnKey as keyOf, usedFt } from '../tools/mapActions'
import { partyOf } from '../tools/party'
import { persisted } from '../tools/persisted'
import { errorText } from './common'

type Mode = 'move' | 'paint' | 'fog' | 'notes' | 'tokens'
type Shape = 'brush' | 'rect' | 'room' | 'fill'
type Pt = { x: number; y: number }
const COLORS = ['#e8c170', '#6fa8dc', '#9ccf86', '#c58be0', '#e0705a', '#f2f2f2']
const view = persisted('dmc.mapView', { cell: 30, players: false }, (raw) => {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  return { cell: typeof o.cell === 'number' && o.cell >= 10 && o.cell <= 60 ? o.cell : 30, players: o.players === true }
})
const newId = () => Math.random().toString(36).slice(2, 10)
const UNDO_LIMIT = 60

const SHAPES: [Shape, string, string][] = [
  ['brush', '🖌️ Brush', 'Tap or drag to draw'],
  ['rect', '▭ Box', 'Drag a box to fill with'],
  ['room', '▢ Room', 'Drag a box to make a walled room (doors on its edge stay)'],
  ['fill', '🪣 Fill', 'Tap an area to fill it with'],
]

const sq = (x: number, y: number, c: number) => `M${x * c} ${y * c}h${c}v${c}h${-c}z`

export function MapBoard({ entity, entities }: { entity: Entity; entities: Entity[] }) {
  const fields = entity.fields
  const [raw, setRaw] = useState<MapGrid>(() => sized(reviveGrid(fields.grid), fields.width, fields.height))
  // The form may have changed the size since; the board always matches the saved width and height.
  const grid = useMemo(() => sized(raw, fields.width, fields.height), [raw, fields.width, fields.height])
  const [mode, setMode] = useState<Mode>('move')
  const [brush, setBrush] = useState('#')
  const [shape, setShape] = useState<Shape>('brush')
  const [fogHide, setFogHide] = useState(false)
  const [fogShape, setFogShape] = useState<'brush' | 'rect'>('rect')
  const [drag, setDrag] = useState<{ a: Pt; b: Pt } | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [noteId, setNoteId] = useState<string | null>(null)
  const [movingNote, setMovingNote] = useState(false)
  const [target, setTarget] = useState<number | null>(null)
  const [dash, setDash] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [label, setLabel] = useState('')
  const [color, setColor] = useState(COLORS[4])
  const [undoCount, setUndoCount] = useState(0)
  const { cell, players } = view.use()
  const combat = combatStore.use()
  const monsters = useLibrary('monsters')
  const svg = useRef<SVGSVGElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const painting = useRef(false)
  // The box being dragged, kept in a ref too so a quick release still sees where it ended.
  const dragRef = useRef<{ a: Pt; b: Pt } | null>(null)
  const startDrag = (d: { a: Pt; b: Pt } | null) => {
    dragRef.current = d
    setDrag(d)
  }
  const undo = useRef<MapGrid[]>([])
  const patternId = useId()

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

  const remember = () => {
    undo.current.push(grid)
    if (undo.current.length > UNDO_LIMIT) undo.current.shift()
    setUndoCount(undo.current.length)
  }
  /** Change the map; `record` false adds to the last undo step (the rest of a brush stroke). */
  const change = (next: MapGrid | ((g: MapGrid) => MapGrid), record = true) => {
    if (record) remember()
    setRaw((prev) => {
      const g = sized(prev, fields.width, fields.height)
      return typeof next === 'function' ? next(g) : next
    })
  }
  const undoLast = () => {
    const prev = undo.current.pop()
    setUndoCount(undo.current.length)
    if (prev) setRaw(prev)
  }

  // What is drawn: in the players' view, secrets look like what they pretend to be.
  const shown = useMemo(() => (players ? playerGrid(grid) : grid), [grid, players])
  const visible = (t: MapToken) => !players || (!t.hidden && !fogged(grid, t.x, t.y))
  const tokens = shown.tokens.filter(visible)
  const tokenHere = (x: number, y: number) => tokens.find((t) => t.x === x && t.y === y)

  const combatant = (t: MapToken) => combatantOf(t, combat)

  // When the combat tracker moves to someone on this map, pick their token and give them fresh movement.
  const activeToken = tokens.find((t) => combatant(t)?.id === combat.activeId && combat.activeId)
  const activeId = activeToken?.id
  // Nothing picked by hand: follow whoever's turn it is.
  const selId = selected ?? activeId ?? null
  const token = tokens.find((t) => t.id === selId) ?? null
  const turnKey = `${combat.round}:${combat.activeId}`
  const [seenTurn, setSeenTurn] = useState(turnKey)
  if (turnKey !== seenTurn) {
    setSeenTurn(turnKey)
    // A new turn: follow the creature whose turn it is (its movement is fresh, see usedFt).
    setSelected(null)
    setTarget(null)
    setDash(false)
  }

  const budget = token ? Math.max(0, token.speed * (dash ? 2 : 1) - usedFt(token, combat)) : 0
  // In the players' view, movement follows what they know: unfound secret doors stay shut.
  const r = token && mode === 'move' ? reach({ ...shown, tokens }, token, budget) : null
  const path = r && target !== null ? pathTo(r, target) : []
  const note = grid.notes?.find((n) => n.id === noteId) ?? null

  const cellOf = (ev: { clientX: number; clientY: number }) => {
    const box = svg.current!.getBoundingClientRect()
    const x = Math.floor((ev.clientX - box.left) / cell)
    const y = Math.floor((ev.clientY - box.top) / cell)
    return x >= 0 && y >= 0 && x < grid.w && y < grid.h ? { x, y } : null
  }

  const setNotes = (notes: MapNote[], record = true) => change({ ...grid, notes }, record)

  function tap(x: number, y: number) {
    const here = tokenHere(x, y)
    const i = y * grid.w + x
    setMessage(null)
    if (mode === 'notes') {
      if (note && movingNote) {
        setMovingNote(false)
        if (noteAt(grid, x, y)) return setMessage('There’s a note on that square already.')
        return setNotes((grid.notes ?? []).map((n) => (n.id === note.id ? { ...n, x, y } : n)))
      }
      const existing = noteAt(grid, x, y)
      if (existing) return setNoteId(existing.id === noteId ? null : existing.id)
      if (note) return setNoteId(null)
      const made: MapNote = { id: newId(), x, y, label: nextNoteLabel(grid), text: '' }
      setNotes([...(grid.notes ?? []), made])
      setNoteId(made.id)
      return
    }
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
        tileAt(shown, x, y).cost === null
          ? 'Nobody can stand there.'
          : `Too far: ${distanceFt(token, { x, y })} ft away in a straight line, and ${token.label} has ${budget} ft of movement left.`,
      )
      return
    }
    if (target !== i) {
      setTarget(i)
      return
    }
    change({ ...grid, tokens: grid.tokens.map((t) => (t.id === token.id ? { ...t, x, y, used: usedFt(t, combat) + cost, turn: keyOf(combat) } : t)) })
    setTarget(null)
    setMessage(`${token.label} moved ${cost} ft.`)
  }

  const drawing = mode === 'paint' || mode === 'fog'
  function onPointerDown(ev: PointerEvent<SVGSVGElement>) {
    if (!drawing) return
    const at = cellOf(ev)
    if (!at) return
    ev.preventDefault()
    ev.currentTarget.setPointerCapture(ev.pointerId)
    if (mode === 'paint' && shape === 'fill') return change((g) => floodFill(g, at.x, at.y, brush))
    if ((mode === 'paint' && shape === 'brush') || (mode === 'fog' && fogShape === 'brush')) {
      painting.current = true
      return change((g) => (mode === 'paint' ? paint(g, at.x, at.y, brush) : setFog(g, at, at, fogHide)))
    }
    startDrag({ a: at, b: at })
  }
  function onPointerMove(ev: PointerEvent<SVGSVGElement>) {
    const d = dragRef.current
    if (!painting.current && !d) return
    const at = cellOf(ev)
    if (!at) return
    if (d) {
      if (at.x !== d.b.x || at.y !== d.b.y) startDrag({ a: d.a, b: at })
      return
    }
    change((g) => (mode === 'paint' ? paint(g, at.x, at.y, brush) : setFog(g, at, at, fogHide)), false)
  }
  function onPointerUp() {
    painting.current = false
    const d = dragRef.current
    if (!d) return
    const { a, b } = d
    startDrag(null)
    if (mode === 'fog') change((g) => setFog(g, a, b, fogHide))
    else if (shape === 'room') change((g) => paintRoom(g, a, b))
    else change((g) => paintRect(g, a, b, brush))
  }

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
  // A big map with fog opens on the part the players can see (where an adventure's map starts).
  const centred = useRef('')
  useEffect(() => {
    const box = scroller.current
    if (!box || !grid.fog || centred.current === entity.id) return
    centred.current = entity.id
    let n = 0
    let sx = 0
    let sy = 0
    for (let i = 0; i < grid.fog.length; i++) {
      if (grid.fog[i] !== '0') continue
      n++
      sx += i % grid.w
      sy += Math.floor(i / grid.w)
    }
    if (!n) return
    box.scrollLeft = Math.max(0, (sx / n + 0.5) * cell - box.clientWidth / 2)
    box.scrollTop = Math.max(0, (sy / n + 0.5) * cell - box.clientHeight / 2)
  }, [entity.id, grid.fog, grid.w, cell])
  const pathPoints = path.map((i) => `${(i % grid.w) * cell + cell / 2},${Math.floor(i / grid.w) * cell + cell / 2}`).join(' ')

  // One path per kind of tile keeps big maps (up to 100 × 100) quick to draw.
  const tileLayer = useMemo(() => {
    const paths = new Map<string, string[]>()
    const marks: ReactNode[] = []
    for (let i = 0; i < shown.tiles.length; i++) {
      const ch = shown.tiles[i]
      const x = i % shown.w
      const y = Math.floor(i / shown.w)
      let list = paths.get(ch)
      if (!list) paths.set(ch, (list = []))
      list.push(sq(x, y, cell))
      const mark = tileDef(ch).mark
      if (mark && cell >= 18) {
        marks.push(
          <text key={i} x={x * cell + cell / 2} y={y * cell + cell / 2} className="mark" fontSize={cell * 0.5}>
            {mark}
          </text>,
        )
      }
    }
    return (
      <>
        {[...paths].map(([ch, d]) => (
          <path key={ch} d={d.join('')} fill={tileDef(ch).color} />
        ))}
        {marks}
      </>
    )
  }, [shown.tiles, shown.w, cell])

  const fogLayer = useMemo(() => {
    if (!grid.fog || !grid.fog.includes('1')) return null
    let d = ''
    for (let i = 0; i < grid.fog.length; i++) if (grid.fog[i] === '1') d += sq(i % grid.w, Math.floor(i / grid.w), cell)
    return <path d={d} className={players ? 'fog players' : 'fog'} />
  }, [grid.fog, grid.w, cell, players])

  const dragBox = drag && {
    x: Math.min(drag.a.x, drag.b.x) * cell,
    y: Math.min(drag.a.y, drag.b.y) * cell,
    w: (Math.abs(drag.a.x - drag.b.x) + 1) * cell,
    h: (Math.abs(drag.a.y - drag.b.y) + 1) * cell,
  }
  const brushLabel = tileDef(brush).label.toLowerCase()
  const fogCount = grid.fog ? grid.fog.split('').filter((f) => f === '1').length : 0
  const notes = sortedNotes(grid)

  const modes: [Mode, string][] = [
    ['move', '🏃 Move'],
    ['paint', '🖌️ Draw'],
    ['fog', '🌫️ Fog'],
    ['notes', '📝 Keys'],
    ['tokens', '♟️ Tokens'],
  ]

  return (
    <section className={players ? 'map-board players' : 'map-board'}>
      {players ? (
        <p className="notice">
          👁 Players’ view: secret doors, hidden traps, DM notes, hidden tokens and fogged areas are hidden.{' '}
          <button type="button" className="btn small secondary" onClick={() => view.set({ cell, players: false })}>
            Back to DM view
          </button>
        </p>
      ) : (
        <div className="segmented" role="group" aria-label="Map mode">
          {modes.map(([m, l]) => (
            <button
              key={m}
              type="button"
              className={mode === m ? 'on' : ''}
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m)
                setTarget(null)
                startDrag(null)
                setMovingNote(false)
                setMessage(null)
              }}
            >
              {l}
            </button>
          ))}
        </div>
      )}

      {!players && mode === 'paint' && (
        <>
          <div className="segmented small" role="group" aria-label="Drawing tool">
            {SHAPES.map(([s, l]) => (
              <button key={s} type="button" className={shape === s ? 'on' : ''} aria-pressed={shape === s} onClick={() => setShape(s)}>
                {l}
              </button>
            ))}
          </div>
          {shape !== 'room' &&
            TILE_GROUPS.map((group) => (
              <div key={group} className="tile-palette" role="group" aria-label={group}>
                <span className="tile-group">{group}</span>
                {TILES.filter((t) => t.group === group).map((t) => (
                  <button
                    key={t.ch}
                    type="button"
                    className={brush === t.ch ? 'tile-btn on' : 'tile-btn'}
                    aria-pressed={brush === t.ch}
                    title={t.looksLike ? `Players see ${tileDef(t.looksLike).label.toLowerCase()}` : undefined}
                    onClick={() => setBrush(t.ch)}
                  >
                    <span className="swatch" style={{ background: t.color }}>
                      {t.mark}
                    </span>
                    {t.label}
                  </button>
                ))}
              </div>
            ))}
        </>
      )}

      {!players && mode === 'fog' && (
        <div className="btn-row">
          <div className="segmented small" role="group" aria-label="Fog">
            <button type="button" className={!fogHide ? 'on' : ''} aria-pressed={!fogHide} onClick={() => setFogHide(false)}>
              ☀️ Reveal
            </button>
            <button type="button" className={fogHide ? 'on' : ''} aria-pressed={fogHide} onClick={() => setFogHide(true)}>
              🌫️ Hide
            </button>
          </div>
          <div className="segmented small" role="group" aria-label="Fog tool">
            <button type="button" className={fogShape === 'rect' ? 'on' : ''} aria-pressed={fogShape === 'rect'} onClick={() => setFogShape('rect')}>
              ▭ Box
            </button>
            <button type="button" className={fogShape === 'brush' ? 'on' : ''} aria-pressed={fogShape === 'brush'} onClick={() => setFogShape('brush')}>
              🖌️ Brush
            </button>
          </div>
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
          ) : tokens.length ? (
            'Tap a token to see where it can move.'
          ) : players ? (
            'No tokens to show.'
          ) : (
            'Add tokens in ♟️ Tokens.'
          ))}
        {!players && mode === 'paint' && `${SHAPES.find(([s]) => s === shape)?.[2]}${shape === 'room' ? '.' : ` ${brushLabel}.`}`}
        {!players && mode === 'fog' && `${fogHide ? 'Hide' : 'Reveal'} squares: ${fogShape === 'rect' ? 'drag a box' : 'tap or drag'}. ${fogCount} square${fogCount === 1 ? '' : 's'} hidden.`}
        {!players &&
          mode === 'notes' &&
          (movingNote && note ? `Tap a square to move key ${note.label}.` : 'Tap a square to add a key (room number or DM note), or tap a key to edit it.')}
        {!players && mode === 'tokens' && (token ? `Tap a square to put ${token.label} there.` : 'Tap a token to pick it up.')}
      </div>

      <div className="map-scroll" ref={scroller}>
        <svg
          ref={svg}
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          className={`map-svg ${drawing ? 'paint' : mode}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={(ev) => {
            if (drawing) return
            const at = cellOf(ev)
            if (at) tap(at.x, at.y)
          }}
          role="img"
          aria-label={`Battle map, ${grid.w} by ${grid.h} squares`}
        >
          <defs>
            <pattern id={patternId} width={cell} height={cell} patternUnits="userSpaceOnUse">
              <path d={`M${cell} 0H0V${cell}`} className="gridline" />
            </pattern>
          </defs>
          {tileLayer}
          <rect width={W} height={H} fill={`url(#${patternId})`} pointerEvents="none" />
          {fogLayer}
          {!players &&
            (grid.notes ?? []).map((n) => {
              const s = Math.max(12, cell * 0.55)
              return (
                <g key={n.id} className={n.id === noteId ? 'note on' : 'note'}>
                  <rect x={n.x * cell + 1} y={n.y * cell + 1} width={Math.max(s, n.label.length * s * 0.55 + 4)} height={s} rx={3} />
                  <text x={n.x * cell + 1 + Math.max(s, n.label.length * s * 0.55 + 4) / 2} y={n.y * cell + 1 + s / 2} fontSize={s * 0.72}>
                    {n.label}
                  </text>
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
          {tokens.map((t) => {
            const c = combatant(t)
            const down = c ? hpState(c) === 'down' : false
            const on = t.id === selId
            return (
              <g key={t.id} className={`token${down ? ' down' : ''}${t.hidden ? ' secret' : ''}`}>
                {t.id === activeId && <circle cx={t.x * cell + cell / 2} cy={t.y * cell + cell / 2} r={cell * 0.5} className="turn-ring" />}
                <circle cx={t.x * cell + cell / 2} cy={t.y * cell + cell / 2} r={cell * 0.4} fill={t.color} className={on ? 'chip-c on' : 'chip-c'} />
                <text x={t.x * cell + cell / 2} y={t.y * cell + cell / 2} className="token-text" fontSize={cell * 0.34}>
                  {down ? '✖' : initials(t.label)}
                </text>
              </g>
            )
          })}
          {dragBox && (
            <rect
              x={dragBox.x}
              y={dragBox.y}
              width={dragBox.w}
              height={dragBox.h}
              className="drag-box"
              fill={mode === 'fog' ? (fogHide ? 'rgba(0,0,0,0.5)' : 'rgba(255,243,196,0.25)') : shape === 'room' ? 'rgba(138,115,84,0.6)' : tileDef(brush).color}
            />
          )}
        </svg>
      </div>

      <div className="map-tools">
        <div className="btn-row">
          <button type="button" className="btn small secondary" aria-label="Zoom out" onClick={() => view.set({ players, cell: Math.max(10, cell - 6) })}>
            −
          </button>
          <button type="button" className="btn small secondary" aria-label="Zoom in" onClick={() => view.set({ players, cell: Math.min(60, cell + 6) })}>
            +
          </button>
          {!players && (
            <>
              <button type="button" className="btn small secondary" disabled={!undoCount} onClick={undoLast}>
                ↶ Undo
              </button>
              <button
                type="button"
                className="btn small secondary"
                onClick={() => {
                  view.set({ cell, players: true })
                  setMode('move')
                  setSelected(null)
                  setTarget(null)
                }}
              >
                👁 Players’ view
              </button>
            </>
          )}
          {mode === 'move' && token && (
            <>
              <button type="button" className={dash ? 'btn small' : 'btn small secondary'} aria-pressed={dash} onClick={() => (setDash(!dash), setTarget(null))}>
                💨 Dash
              </button>
              <button
                type="button"
                className="btn small secondary"
                onClick={() => {
                  change({ ...grid, tokens: grid.tokens.map((t) => (t.id === token.id ? { ...t, used: 0, turn: keyOf(combat) } : t)) })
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
            Each square is {SQUARE_FT} ft; diagonals cost the same. Rubble, water, trees, crawlways, lava, chests and squares with other creatures cost
            double. The current combat turn is picked automatically.
          </p>
        )}

        {!players && mode === 'paint' && (
          <>
            <p className="hint">
              Secret doors, illusory walls, false doors and hidden traps show as what they pretend to be in 👁 Players’ view. Use several maps for
              separate levels.
            </p>
            <div className="btn-row">
              <button type="button" className="btn small secondary" onClick={() => confirm('Replace the map with a room with walls round it?') && change(placeAll({ ...grid, ...walledRoom(grid.w, grid.h), tokens: grid.tokens }))}>
                ▢ Walled room
              </button>
              <button type="button" className="btn small secondary" onClick={() => confirm('Replace the map with a random dungeon?') && change(placeAll({ ...grid, ...randomDungeon(grid.w, grid.h), tokens: grid.tokens }))}>
                ✨ Random dungeon
              </button>
              <button type="button" className="btn small secondary" onClick={() => confirm('Fill the whole map with solid wall, ready to carve rooms out of?') && change({ ...grid, tiles: '#'.repeat(grid.w * grid.h) })}>
                ■ All wall
              </button>
              <button type="button" className="btn small secondary" onClick={() => confirm('Clear the whole map to floor?') && change({ ...grid, tiles: '.'.repeat(grid.w * grid.h) })}>
                Clear
              </button>
            </div>
          </>
        )}

        {!players && mode === 'fog' && (
          <>
            <div className="btn-row">
              <button type="button" className="btn small secondary" onClick={() => change(fogAll(grid, true))}>
                🌫️ Hide everything
              </button>
              <button type="button" className="btn small secondary" disabled={!grid.fog} onClick={() => change(fogAll(grid, false))}>
                ☀️ Reveal everything
              </button>
              <button
                type="button"
                className="btn small secondary"
                disabled={!fogCount}
                onClick={() => {
                  let g = grid
                  for (const t of grid.tokens.filter((t) => !t.hidden && (t.ref?.kind === 'character' || t.color === COLORS[0]))) {
                    g = setFog(g, { x: t.x - 2, y: t.y - 2 }, { x: t.x + 2, y: t.y + 2 }, false)
                  }
                  change(g)
                }}
              >
                🔦 Reveal round the party
              </button>
            </div>
            <p className="hint">Fogged squares are shaded here and black in 👁 Players’ view. Reveal rooms as the party explores.</p>
          </>
        )}

        {!players && mode === 'notes' && (
          <>
            {note && (
              <div className="note-edit">
                <div className="btn-row">
                  <input
                    className="note-label"
                    aria-label="Key"
                    maxLength={4}
                    value={note.label}
                    onChange={(e) => setNotes((grid.notes ?? []).map((n) => (n.id === note.id ? { ...n, label: e.target.value } : n)), false)}
                  />
                  <span className="muted">
                    at ({note.x + 1},{note.y + 1})
                  </span>
                  <button type="button" className={movingNote ? 'btn small' : 'btn small secondary'} aria-pressed={movingNote} onClick={() => setMovingNote(!movingNote)}>
                    ✥ Move
                  </button>
                  <button
                    type="button"
                    className="btn small secondary"
                    onClick={() => {
                      setNotes((grid.notes ?? []).filter((n) => n.id !== note.id))
                      setNoteId(null)
                      setMovingNote(false)
                    }}
                  >
                    Delete
                  </button>
                </div>
                <textarea
                  aria-label={`Key ${note.label} notes`}
                  rows={4}
                  placeholder="What’s here: the room, its traps and secrets, what happens when touched…"
                  value={note.text}
                  onChange={(e) => setNotes((grid.notes ?? []).map((n) => (n.id === note.id ? { ...n, text: e.target.value } : n)), false)}
                />
              </div>
            )}
            {notes.length > 0 && (
              <ul className="token-list">
                {notes.map((n) => (
                  <li key={n.id} className={n.id === noteId ? 'on' : ''}>
                    <button type="button" className="token-name" onClick={() => setNoteId(n.id === noteId ? null : n.id)}>
                      <strong>{n.label}</strong> {n.text.split('\n')[0].slice(0, 80) || <span className="muted">(no notes yet)</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="hint">Keys are for you and the Bot DM only; they never show in 👁 Players’ view.</p>
          </>
        )}

        {!players && mode === 'tokens' && (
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
                    <button
                      type="button"
                      className="icon-btn"
                      aria-pressed={!!t.hidden}
                      aria-label={t.hidden ? `Show ${t.label} to players` : `Hide ${t.label} from players`}
                      title={t.hidden ? 'Hidden from players' : 'Players can see it'}
                      onClick={() => change({ ...grid, tokens: grid.tokens.map((x) => (x.id === t.id ? { ...x, hidden: !x.hidden || undefined } : x)) })}
                    >
                      {t.hidden ? '🙈' : '👁'}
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
            <p className="hint">🙈 hides a token from the players’ view: a lurking monster, a mimic, an invisible foe.</p>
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
    const ok = tileAt(out, t.x, t.y).cost !== null && !out.tokens.some((k) => k.x === t.x && k.y === t.y)
    const spot = ok ? { x: t.x, y: t.y } : freeSquare(out, t.x, t.y)
    if (spot) out = { ...out, tokens: [...out.tokens, { ...t, ...spot }] }
  }
  return out
}
