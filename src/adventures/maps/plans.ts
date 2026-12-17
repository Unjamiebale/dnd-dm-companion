import { Canvas, type Pt } from './canvas'

/**
 * One full map for each holiday campaign: every place in the adventure, joined by roads and paths.
 * Inside each place a square is 5 ft; the distances between places are shortened to fit.
 * Places under the ground (or out of this world) are drawn in walled boxes of their own.
 */
export interface MapPlan {
  w: number
  h: number
  /** The ground everywhere to begin with. */
  base: string
  draw: (c: Canvas) => void
}

const P = (x: number, y: number): Pt => ({ x, y })

/** Kettlewick: the town of the first and last campaigns of the Year of Feasts. */
function kettlewick(c: Canvas): { square: Pt; river: number; hallDoor: Pt } {
  // The frozen river along the south of the town, with one bridge.
  const river = 40
  c.river([P(0, river), P(20, river + 1), P(44, river), P(71, river + 2)], 3, 'J')
  c.bridge(P(24, river - 3), P(24, river + 3))
  // The cobbled square, with market stalls.
  c.rect(12, 20, 22, 12, 'R')
  c.stalls(15, 24, 4, 2, 's')
  c.path([P(23, 31), P(24, river - 3)], 'R', 2)
  c.path([P(24, river + 3), P(24, 55)], 'R', 2)
  c.path([P(33, 26), P(44, 24)], 'R', 2)
  c.path([P(0, 26), P(12, 26)], 'R', 2)
  // The Corn Hall on the north side of the square, the clock tower at its east end.
  const hallDoor = c.hall(10, 6, 22, 11, 's', { end: '=' })
  c.room(31, 6, 6, 6)
  c.set(33, 8, '<')
  c.set(31, 9, '+')
  c.houses({ x: 1, y: 2, w: 9, h: 36 }, 4)
  c.houses({ x: 2, y: 33, w: 40, h: 6 }, 3)
  c.houses({ x: 34, y: 12, w: 10, h: 26 }, 3)
  c.houses({ x: 2, y: 44, w: 40, h: 11 }, 4)
  return { square: P(23, 27), river, hallDoor }
}

export const MAP_PLANS: Record<string, MapPlan> = {
  // ---------- New Year: The Last Minute of the Year ----------
  'last-minute-of-the-year': {
    w: 72,
    h: 56,
    base: 'Z',
    draw(c) {
      const k = kettlewick(c)
      c.area('town', { x: 0, y: 0, w: 44, h: 56 }, k.square)
      c.area('hall', { x: 10, y: 6, w: 22, h: 11 }, P(15, 11))
      // The quarry road, out to the east.
      c.path([P(44, 24), P(52, 22), P(56, 16)], 'R', 1, null, 1)
      c.blob(60, 12, 11, 10, ':', 0.3)
      c.blob(60, 12, 8, 7, '.', 0.3)
      c.blob(57, 9, 2, 2, 'J')
      c.blob(64, 15, 3, 2, 'J')
      c.set(62, 6, 'E')
      c.set(55, 15, 'O')
      c.set(66, 9, 'O')
      c.room(63, 3, 5, 4, '.')
      c.set(65, 3, ':')
      c.set(64, 5, ':')
      c.set(60, 12, 'C')
      c.area('quarry', { x: 49, y: 2, w: 22, h: 21 }, P(60, 13))
      // Inside the clock tower: the works behind the four faces.
      const r = { x: 48, y: 30, w: 20, h: 16 }
      c.inset(r, 'Inside the clock tower: ninety steps up from the door at the east end of the Corn Hall')
      c.room(r.x, r.y, r.w, r.h)
      for (const [x, y] of [[53, 35], [58, 34], [62, 38], [55, 40], [60, 41]]) c.set(x, y, 'E')
      c.set(r.x + 1, r.y + r.h - 2, '>')
      c.rect(r.x + 8, r.y + 1, 4, 2, 'O')
      for (const [x, y] of [[r.x + 10, r.y], [r.x, r.y + 8], [r.x + r.w - 1, r.y + 8], [r.x + 10, r.y + r.h - 1]]) c.set(x, y, '*')
      c.note(P(r.x + 3, r.y + 3), 'The four great clock faces, glowing like moons (marked ✦ in the walls)')
      c.area('tower', r, P(r.x + 4, r.y + 8))
    },
  },

  // ---------- Burns Night: The Piper of Glenbrae ----------
  'piper-of-glenbrae': {
    w: 72,
    h: 56,
    base: ',',
    draw(c) {
      // The moor, high in the north-east: heather, peat banks, mist and bog.
      c.scatter(40, 0, 32, 26, ':', 0.12)
      c.scatter(40, 0, 32, 26, 'M', 0.1)
      for (const [x, y] of [[48, 6], [62, 10], [55, 18], [67, 4]]) c.blob(x, y, 3, 2, '~', 0.4)
      c.path([P(44, 3), P(60, 3)], '#', 1)
      c.path([P(50, 22), P(66, 22)], '#', 1)
      c.blob(60, 14, 4, 3, 'M', 0.3)
      c.blob(60, 14, 2, 2, '~', 0.2)
      c.area('moor', { x: 40, y: 0, w: 32, h: 26 }, P(52, 12))
      c.note(P(60, 13), 'The Bog Hollow: half-frozen bog water, mist to the knee')
      // The burn runs down the glen from the north.
      c.river([P(30, 0), P(34, 18), P(32, 34), P(38, 55)], 2)
      // Glenbrae: cottages along the burn, the road beside them.
      c.path([P(37, 26), P(40, 40), P(42, 55)], 'R', 1)
      c.path([P(40, 30), P(52, 22)], 'R', 1, null, 1)
      c.houses({ x: 39, y: 28, w: 30, h: 26 }, 9, P(41, 40))
      c.hall(44, 34, 12, 8, 'w', { pillars: false })
      c.area('inn', { x: 44, y: 34, w: 12, h: 8 }, P(49, 37))
      c.area('glen', { x: 36, y: 26, w: 36, h: 30 }, P(41, 46))
      // The long hill, with the kirk ruin on top.
      c.blob(14, 18, 14, 14, ':', 0.5, ',')
      c.blob(14, 18, 10, 10, ',', 0.2)
      c.church(10, 12, 14, 9, { ruined: true, yard: 3 })
      c.area('kirk', { x: 4, y: 6, w: 24, h: 20 }, P(17, 16))
      // The brig: one steep arch over the burn, on the way down from the kirk.
      c.path([P(6, 16), P(10, 30), P(28, 31)], 'R', 1, null, 1)
      c.bridge(P(29, 31), P(37, 31))
      c.area('brig', { x: 28, y: 28, w: 9, h: 5 }, P(32, 31))
    },
  },

  // ---------- Valentine's: The Hearts of Larkspur ----------
  'hearts-of-larkspur': {
    w: 72,
    h: 56,
    base: ',',
    draw(c) {
      c.river([P(0, 32), P(30, 34), P(72, 31)], 4)
      // Larkspur: painted houses round the green, on the north bank.
      c.path([P(0, 12), P(72, 12)], 'R', 2)
      c.path([P(36, 12), P(36, 30)], 'R', 2)
      c.houses({ x: 1, y: 1, w: 70, h: 10 }, 8)
      c.houses({ x: 1, y: 15, w: 18, h: 15 }, 3)
      c.houses({ x: 54, y: 15, w: 17, h: 15 }, 3)
      c.area('town', { x: 0, y: 0, w: 72, h: 30 }, P(8, 13))
      // The fair on the green: stalls, the stage, the goat pen.
      c.stalls(21, 15, 3, 1, 's')
      c.stalls(38, 15, 3, 1, 's')
      c.rect(28, 23, 6, 3, '.')
      c.set(30, 23, '=')
      c.frame(42, 22, 6, 5, 'V')
      c.set(44, 26, '+')
      c.area('fair', { x: 20, y: 14, w: 32, h: 16 }, P(30, 25))
      c.note(P(45, 24), 'The goat pen (Clover the goat)')
      // The Lovers' Bridge, with room underneath.
      c.bridge(P(36, 28), P(36, 38))
      c.area('bridge', { x: 33, y: 28, w: 7, h: 11 }, P(36, 33))
      // Larkspur Wood on the south bank, with a stream and the hollow oak.
      c.path([P(36, 38), P(36, 44)], 'R', 1)
      c.forest(0, 38, 72, 18, 0.45)
      c.river([P(10, 55), P(30, 46), P(36, 39)], 1)
      c.blob(50, 47, 5, 4, ',', 0.2)
      c.blob(50, 47, 2, 2, '#', 0)
      c.set(50, 47, '.')
      c.set(50, 48, '.')
      c.set(50, 49, '+')
      c.set(50, 50, 'C')
      c.path([P(36, 44), P(50, 51)], ',', 1, 'T')
      c.area('wood', { x: 0, y: 38, w: 72, h: 18 }, P(22, 44))
      c.note(P(50, 47), 'The hollow oak, hung with stolen ribbons; the cauldron of pink philter at its foot')
    },
  },

  // ---------- Pancake Day: The Great Flapjack Race ----------
  'great-flapjack-race': {
    w: 72,
    h: 56,
    base: ',',
    draw(c) {
      // The High Street: the race course, steep cobbles from the mill down to the church.
      c.path([P(36, 10), P(36, 46)], 'R', 3)
      c.houses({ x: 24, y: 11, w: 10, h: 34 }, 5, P(36, 28))
      c.houses({ x: 39, y: 11, w: 10, h: 34 }, 5, P(36, 28))
      c.area('street', { x: 33, y: 10, w: 7, h: 36 }, P(36, 28))
      c.path([P(36, 46), P(36, 51), P(39, 51)], 'R', 3)
      c.church(43, 47, 12, 8, { yard: 0 })
      c.area('town', { x: 22, y: 8, w: 28, h: 48 }, P(36, 20))
      c.note(P(36, 46), 'The church door: the finish line')
      // Crumb's Mill on the hill at the top, by the millstream.
      c.river([P(52, 0), P(46, 4), P(44, 10), P(60, 20), P(72, 22)], 2)
      c.frame(26, 0, 18, 10, 'V')
      c.set(35, 9, 'K')
      c.mill(30, 1, 10, 7, 's', 'e')
      c.area('mill', { x: 26, y: 0, w: 18, h: 10 }, P(35, 8))
      // Hedley Farm: the barn, empty henhouses and a broken fence.
      c.path([P(2, 30), P(22, 30), P(34, 28)], 'R', 1)
      c.frame(2, 16, 20, 22, 'V')
      for (const [x, y] of [[8, 16], [2, 25], [21, 33]]) c.set(x, y, ',')
      c.room(4, 18, 10, 8, '.')
      c.rect(5, 19, 8, 1, ':')
      c.set(9, 25, '+')
      c.room(15, 19, 4, 3, '.')
      c.set(16, 21, '+')
      c.room(15, 23, 4, 3, '.')
      c.set(16, 25, '+')
      c.house(4, 30, 7, 6, 'e', { table: true })
      c.area('farm', { x: 2, y: 16, w: 20, h: 22 }, P(9, 22))
      // The vault under the mill.
      const r = { x: 3, y: 41, w: 19, h: 13 }
      c.inset(r, 'The vault under Crumb’s Mill: the stairs down are in the mill’s corner')
      c.room(r.x, r.y, r.w, r.h)
      c.set(r.x + 1, r.y + 1, '<')
      for (let x = r.x + 3; x < r.x + r.w - 4; x += 3) {
        c.rect(x, r.y + 2, 1, 3, 'C')
        c.rect(x, r.y + 8, 1, 3, 'C')
      }
      c.set(r.x + r.w - 2, r.y + 6, '=')
      c.set(r.x + r.w - 3, r.y + 6, 'C')
      c.area('vault', r, P(r.x + 4, r.y + 6))
    },
  },

  // ---------- St David's Day: The Dragons Under the Hill ----------
  'dragons-under-the-hill': {
    w: 72,
    h: 56,
    base: ',',
    draw(c) {
      // Dinas Goch: the red hill, half-built walls and rubble, a waterfall down its side.
      c.blob(22, 13, 20, 12, ':', 0.4, ',')
      c.blob(22, 13, 14, 8, ',', 0.3)
      c.path([P(12, 8), P(26, 6), P(32, 12)], '#', 1)
      c.path([P(14, 18), P(28, 19)], '#', 1)
      c.scatter(10, 5, 26, 16, ':', 0.15, ',')
      c.river([P(38, 4), P(40, 20), P(44, 30), P(48, 55)], 2)
      const behind = c.cave(30, 3, 9, 8, { fill: 0.3 })
      c.path([P(38, 7), P(behind[0].x, behind[0].y)], '.', 1, '#')
      c.set(behind[behind.length - 1].x, behind[behind.length - 1].y, '>')
      c.area('hill', { x: 2, y: 1, w: 40, h: 25 }, P(20, 12))
      c.note(P(34, 7), 'The cave behind the waterfall, full of bats; the way down to the Dragons’ Pool')
      // Llanfair: whitewashed cottages along the river, the slate chapel.
      c.path([P(50, 26), P(50, 55)], 'R', 2)
      c.path([P(20, 30), P(44, 34), P(62, 34)], 'R', 1)
      c.bridge(P(42, 34), P(48, 34))
      c.hall(52, 38, 16, 9, 'w')
      c.area('hall', { x: 52, y: 38, w: 16, h: 9 }, P(60, 42))
      c.church(56, 49, 10, 6, { tower: false })
      c.houses({ x: 52, y: 24, w: 19, h: 13 }, 4, P(50, 34))
      c.houses({ x: 2, y: 36, w: 36, h: 18 }, 6, P(20, 40))
      c.area('town', { x: 0, y: 28, w: 72, h: 28 }, P(24, 33))
      // The tithe barn at the edge of town.
      c.room(4, 28, 14, 7, '.')
      c.set(17, 31, '+')
      c.set(6, 31, '*')
      c.set(10, 29, 'N')
      c.area('barn', { x: 4, y: 28, w: 14, h: 7 }, P(12, 32))
      // The Dragons' Pool, under the hill.
      const r = { x: 46, y: 1, w: 25, h: 20 }
      c.inset(r, 'The Dragons’ Pool: under the hill, down from the cave behind the waterfall')
      const pool = c.cave(r.x, r.y, r.w, r.h, { fill: 0.38 })
      const up = pool.reduce((a, b) => (b.x < a.x ? b : a))
      c.set(up.x, up.y, '<')
      c.blob(r.x + 12, r.y + 10, 7, 5, '~', 0.2, '.')
      c.blob(r.x + 16, r.y + 10, 4, 5, 'J', 0.2, '~')
      c.scatter(r.x + 5, r.y + 5, 7, 10, '^', 0.25, '~')
      c.area('pool', r, P(r.x + 3, r.y + 10))
      c.note(P(r.x + 8, r.y + 10), 'The boiling half of the pool (the red dragon)')
      c.note(P(r.x + 17, r.y + 10), 'The frozen half of the pool (the white dragon)')
    },
  },

  // ---------- Mothering Sunday: The Long Walk Home ----------
  'long-walk-home': {
    w: 72,
    h: 56,
    base: ',',
    draw(c) {
      // Ashby Hall in its gardens.
      c.frame(0, 14, 22, 28, 'V')
      c.room(2, 18, 17, 18)
      c.rect(2, 26, 17, 1, '#')
      c.rect(10, 18, 1, 18, '#')
      for (const [x, y] of [[10, 22], [10, 31], [6, 26], [14, 26]]) c.set(x, y, '+')
      c.set(5, 20, '<')
      c.hall(2, 18, 9, 9, 'e', { pillars: false })
      c.set(18, 31, '+')
      c.set(21, 31, 'R')
      c.area('ashby', { x: 0, y: 14, w: 22, h: 28 }, P(14, 31))
      // The Hollin Road east, through the wood, to Thornby.
      c.forest(22, 0, 32, 56, 0.55)
      c.path([P(19, 31), P(32, 34), P(44, 28), P(56, 30)], 'R', 2, null, 1)
      c.area('road', { x: 22, y: 26, w: 34, h: 10 }, P(30, 33))
      c.area('wood', { x: 22, y: 0, w: 32, h: 56 }, P(44, 44))
      // The nettle path to Mother Nettle's cottage.
      c.path([P(40, 29), P(38, 18), P(36, 11)], '.', 1, 'T,')
      c.scatter(35, 11, 6, 18, '^', 0.25, 'T')
      c.blob(36, 7, 5, 4, ',', 0.1)
      c.house(33, 4, 7, 5, 's', { table: true, chest: false })
      c.set(36, 5, 'L')
      c.scatter(31, 3, 12, 8, 'V', 0.12, ',')
      c.area('cottage', { x: 31, y: 2, w: 12, h: 10 }, P(35, 6))
      // Thornby: cottages round the church.
      c.church(60, 18, 10, 6, { tower: false, yard: 2 })
      c.houses({ x: 55, y: 28, w: 16, h: 27 }, 6, P(58, 30))
      c.area('thornby', { x: 54, y: 14, w: 18, h: 42 }, P(60, 30))
    },
  },

  // ---------- St Patrick's Day: The Serpents' Return ----------
  'serpents-return': {
    w: 72,
    h: 56,
    base: ',',
    draw(c) {
      // The sea to the south, the harbour cut into the shore.
      c.rect(0, 38, 72, 18, '~')
      c.blob(50, 37, 14, 6, '~', 0.1)
      c.path([P(36, 38), P(36, 32)], 'R', 2)
      c.path([P(64, 38), P(64, 33)], 'R', 2)
      c.rect(44, 36, 2, 9, '.')
      c.rect(54, 38, 2, 8, '.')
      for (const [x, y] of [[47, 40], [52, 42], [58, 39]]) c.rect(x, y, 2, 1, 'C')
      c.house(60, 26, 6, 5, 's', { table: true })
      c.area('harbour', { x: 36, y: 30, w: 32, h: 16 }, P(50, 36))
      c.note(P(63, 28), 'The harbourmaster’s office, its lamp burning late')
      // Carraig: painted houses up from the harbour, and the Green Lantern.
      c.path([P(24, 22), P(72, 22)], 'R', 2)
      c.houses({ x: 28, y: 2, w: 43, h: 18 }, 9, P(50, 22))
      c.houses({ x: 38, y: 25, w: 20, h: 8 }, 2, P(50, 22))
      c.hall(28, 24, 9, 8, 'e', { pillars: false })
      c.set(29, 30, '>')
      c.area('town', { x: 24, y: 0, w: 48, h: 34 }, P(50, 21))
      c.note(P(32, 27), 'The Green Lantern pub (snakes in the cellar)')
      // The headland, the abbey on top, cliffs round its edge.
      c.blob(12, 22, 14, 18, ',', 0.2, '~,')
      c.path([P(0, 38), P(10, 40), P(24, 36)], '#', 2)
      c.path([P(24, 22), P(14, 20)], 'R', 1, null, 1)
      c.church(8, 8, 12, 7, { ruined: true, tower: false })
      c.tower(5, 18, 2)
      c.room(11, 15, 8, 8, ',')
      for (const [x, y] of [[13, 17], [16, 17], [13, 20], [16, 20]]) c.set(x, y, 'I')
      c.set(14, 15, '.')
      c.set(17, 21, 'C')
      c.area('abbey', { x: 2, y: 4, w: 20, h: 20 }, P(14, 19))
      c.note(P(17, 21), 'The old beehive in the cloister')
      // The sea cave under the cliffs, half drowned at high tide.
      const r = { x: 2, y: 42, w: 30, h: 12 }
      c.inset(r, 'The Sea Cave, under the headland cliffs: by boat, or along the rocks at low tide')
      const sea = c.cave(r.x, r.y, r.w, r.h, { fill: 0.35 })
      const mouth = sea.reduce((a, b) => (b.x > a.x ? b : a))
      c.path([mouth, P(r.x + r.w + 1, mouth.y)], '~', 2, null)
      c.blob(r.x + 18, r.y + 7, 9, 4, '~', 0.2, '.')
      c.set(r.x + 22, r.y + 6, 'A')
      c.area('cave', r, P(r.x + 22, r.y + 7))
      c.note(P(r.x + 23, r.y + 5), 'The cracked shamrock stone')
    },
  },

  // ---------- Easter: The Egg of Dawn ----------
  'egg-of-dawn': {
    w: 72,
    h: 56,
    base: 'Z',
    draw(c) {
      // Highcombe, under the tor.
      c.path([P(0, 44), P(30, 44)], 'R', 2)
      c.houses({ x: 2, y: 36, w: 30, h: 19 }, 7, P(16, 44))
      c.church(18, 48, 8, 5, { tower: false })
      c.area('village', { x: 0, y: 34, w: 32, h: 22 }, P(14, 44))
      // The tor: a crown of granite with a hollow in the middle.
      c.path([P(14, 40), P(16, 24)], 'G', 1, null, 1)
      c.blob(16, 14, 11, 9, ':', 0.3)
      c.ring(16, 14, 6, '#', 1)
      c.blob(16, 14, 5, 5, 'Z', 0)
      for (const [x, y] of [[16, 8], [16, 20], [10, 14]]) c.set(x, y, ':')
      c.set(16, 14, '*')
      c.area('tor', { x: 5, y: 4, w: 22, h: 20 }, P(14, 16))
      c.note(P(16, 14), 'The hollow where the Egg of Dawn is laid')
      // The high fells, the frozen river and its glassy falls.
      c.rocks(32, 0, 40, 56, 0.08)
      c.path([P(30, 44), P(44, 34), P(52, 22)], 'G', 1, null, 1)
      c.river([P(72, 30), P(56, 28), P(44, 18), P(34, 0)], 3, 'J')
      c.path([P(36, 22), P(52, 10)], '#', 1, null)
      c.path([P(44, 15), P(46, 21)], 'J', 2, null)
      c.area('fells', { x: 32, y: 26, w: 40, h: 30 }, P(56, 42))
      c.area('river', { x: 36, y: 10, w: 24, h: 20 }, P(46, 18))
      c.note(P(46, 15), 'The frozen waterfall: the only crossing. The snow bear dens beneath it')
      // Rime's Hollow, under the glacier.
      c.blob(62, 8, 10, 8, 'J', 0.2)
      c.cave(57, 2, 12, 10, { floor: 'J' })
      c.set(57, 7, 'J')
      c.set(56, 7, 'J')
      c.area('cave', { x: 56, y: 1, w: 15, h: 12 }, P(62, 6))
      c.note(P(66, 6), 'The pillar of ice holding the Egg of Dawn, at the back of the cave')
    },
  },

  // ---------- St George's Day: The Knucker of Fenwold ----------
  'knucker-of-fenwold': {
    w: 72,
    h: 56,
    base: ',',
    draw(c) {
      // The Great Fen: reeds, black water and mist, and only one causeway.
      for (let k = 0; k < 30; k++) c.blob(c.int(28, 70), c.int(2, 54), c.int(2, 5), c.int(2, 4), '~', 0.4)
      c.scatter(28, 0, 44, 56, 'T', 0.12)
      c.scatter(28, 0, 44, 56, 'M', 0.08)
      c.path([P(26, 30), P(38, 26), P(48, 30), P(56, 22), P(60, 12)], 'G', 1, null, 1)
      c.path([P(48, 30), P(56, 42)], 'G', 1, null, 1)
      c.area('fen', { x: 28, y: 0, w: 44, h: 56 }, P(40, 27))
      // Grall's village: reed huts on rafts.
      c.blob(60, 46, 9, 7, '~', 0.1)
      for (const [x, y] of [[54, 42], [61, 41], [57, 48], [64, 47]]) {
        c.rect(x, y, 5, 4, '.')
        c.room(x + 1, y, 3, 3, '.')
        c.set(x + 2, y + 2, '+')
      }
      c.set(59, 45, '=')
      c.area('village', { x: 52, y: 39, w: 18, h: 14 }, P(58, 45))
      // The Knucker Hole, ringed by bones.
      c.blob(60, 9, 6, 5, ':', 0)
      c.blob(60, 9, 4, 3, '~', 0)
      c.set(60, 9, 'O')
      c.area('hole', { x: 54, y: 4, w: 13, h: 11 }, P(55, 9))
      // Fenwold: houses on stilts round the one hill, its church on top.
      c.blob(13, 28, 13, 14, ':', 0.3, ',')
      c.blob(13, 28, 11, 12, ',', 0.2)
      c.church(9, 14, 10, 6, { tower: true, yard: 1 })
      c.houses({ x: 1, y: 36, w: 26, h: 19 }, 6, P(14, 34))
      c.houses({ x: 1, y: 1, w: 26, h: 10 }, 3)
      c.area('town', { x: 0, y: 0, w: 28, h: 56 }, P(6, 46))
      // The green, the mummers' stage, the empty cow pen.
      c.rect(6, 24, 6, 3, '.')
      c.set(8, 24, '=')
      c.frame(17, 26, 6, 5, 'V')
      c.set(17, 28, ',')
      c.area('green', { x: 4, y: 22, w: 22, h: 12 }, P(12, 29))
      c.note(P(19, 28), 'The empty cow pen')
    },
  },

  // ---------- May Day: The Green Man Sleeps ----------
  'green-man-sleeps': {
    w: 72,
    h: 56,
    base: ',',
    draw(c) {
      // Ashdown Vale: orchards, a village, the maypole on the green.
      c.path([P(0, 30), P(24, 28)], 'R', 2)
      c.houses({ x: 1, y: 34, w: 20, h: 20 }, 5, P(10, 30))
      for (let y = 4; y < 22; y += 3) for (let x = 2; x < 20; x += 3) c.set(x, y, 'T')
      c.blob(12, 29, 4, 3, ',', 0)
      c.set(12, 29, 'I')
      c.area('vale', { x: 0, y: 0, w: 22, h: 56 }, P(10, 28))
      c.note(P(13, 29), 'The maypole, lying on the green')
      // The Old Wood, greying from the heart outwards.
      c.forest(22, 0, 50, 56, 0.55)
      c.scatter(40, 10, 30, 36, 'M', 0.12, ',T')
      c.path([P(23, 28), P(36, 26), P(48, 28), P(56, 26)], ',', 1, 'TM', 1)
      c.area('wood', { x: 22, y: 0, w: 50, h: 56 }, P(28, 28))
      // Hazel's Grove: a ring of hazels round a spring.
      c.blob(36, 10, 6, 5, ',', 0)
      c.ring(36, 10, 4, 'T', 1)
      c.blob(36, 10, 1, 1, '~', 0)
      c.path([P(32, 26), P(36, 14)], ',', 1, 'T', 1)
      c.area('grove', { x: 30, y: 4, w: 13, h: 12 }, P(37, 12))
      // The Dreaming Barrow: a mound with a passage and side chambers.
      c.blob(38, 45, 10, 6, ':', 0.1)
      c.rect(29, 45, 18, 1, '.')
      c.set(29, 45, '+')
      for (const x of [33, 38, 43]) {
        c.room(x - 1, 41, 3, 4, '.')
        c.room(x - 1, 46, 3, 4, '.')
        c.set(x, 44, '.')
        c.set(x, 46, '.')
        c.set(x, 42, 'C')
        c.set(x, 48, 'C')
      }
      c.rect(28, 44, 20, 1, '#', ':')
      c.rect(28, 46, 20, 1, '#', ':')
      c.path([P(30, 28), P(26, 45), P(28, 45)], ',', 1, 'T', 1)
      c.area('barrow', { x: 28, y: 39, w: 21, h: 12 }, P(31, 45))
      // The Heart of the Wood.
      c.blob(60, 27, 8, 7, ',', 0.2)
      c.scatter(52, 20, 16, 14, 'M', 0.25, ',')
      c.set(60, 27, '*')
      c.area('greenman', { x: 52, y: 20, w: 17, h: 14 }, P(58, 27))
      c.note(P(60, 27), 'Where the Green Man stands, rooted')
    },
  },

  // ---------- Spring Bank Holiday: The Great Cheese Chase ----------
  'great-cheese-chase': {
    w: 72,
    h: 56,
    base: ',',
    draw(c) {
      // Hedges and fields over all of it.
      for (const y of [12, 26, 42]) c.path([P(0, y), P(72, y + 2)], 'V', 1, ',', 1)
      // Cooper's Tump, with the abbey on top and Coombe Prior below.
      c.blob(12, 12, 11, 10, ':', 0.3)
      c.blob(12, 10, 6, 5, ',', 0.1)
      c.church(8, 7, 9, 5, { tower: false })
      c.houses({ x: 1, y: 24, w: 22, h: 14 }, 4)
      c.area('tump', { x: 1, y: 1, w: 22, h: 22 }, P(12, 16))
      c.area('county', { x: 0, y: 0, w: 72, h: 56 }, P(4, 44))
      // Stoke Wenlow Market.
      c.rect(26, 34, 18, 12, 'R')
      c.stalls(27, 35, 4, 1)
      c.houses({ x: 22, y: 30, w: 26, h: 24 }, 6, P(35, 40))
      c.area('market', { x: 22, y: 30, w: 26, h: 24 }, P(34, 42))
      // The River Bray, its bridge and its mill.
      c.river([P(54, 0), P(52, 20), P(56, 40), P(54, 56)], 4)
      c.bridge(P(48, 20), P(58, 20))
      c.mill(58, 24, 7, 5, 'e', 'w')
      c.blob(52, 30, 2, 2, '~')
      c.area('river', { x: 47, y: 14, w: 20, h: 18 }, P(53, 18))
      // Morwen's Hill: the giant's camp, the bonfire and the pit.
      c.blob(64, 8, 7, 6, ':', 0.3)
      c.blob(64, 8, 5, 4, 'G', 0.2)
      c.blob(65, 6, 2, 1, 'L', 0)
      c.rect(60, 10, 3, 2, 'X')
      c.room(67, 9, 4, 4, 'G')
      c.set(67, 11, '+')
      c.area('giant', { x: 57, y: 1, w: 15, h: 14 }, P(62, 7))
      c.note(P(61, 10), 'Morwen’s pit for the cheese (covered over)')
      // The cheese's trench across everything.
      c.path([P(14, 20), P(20, 30), P(36, 40), P(46, 30), P(58, 20), P(62, 12)], 'G', 2, null, 2)
      c.note(P(20, 28), 'The cheese-shaped trench, rolling on across the county')
    },
  },

  // ---------- Father's Day: The Keeper of the Light ----------
  'keeper-of-the-light': {
    w: 72,
    h: 56,
    base: '~',
    draw(c) {
      // Gullhaven, round its deep bay.
      c.blob(10, 10, 22, 16, ',', 0.2)
      c.rect(0, 0, 36, 6, ',')
      c.path([P(0, 18), P(26, 20)], '#', 1)
      c.rect(22, 14, 2, 10, '.')
      c.houses({ x: 1, y: 1, w: 30, h: 15 }, 8, P(14, 18))
      c.hall(14, 6, 10, 6, 's', { pillars: false })
      c.area('harbour', { x: 0, y: 0, w: 32, h: 24 }, P(12, 16))
      c.note(P(23, 23), 'The harbour wall, hung with nets')
      // Gull Rock and its lighthouse, out to sea.
      c.blob(60, 10, 7, 6, ':', 0.3)
      c.tower(60, 10, 3)
      c.set(60, 13, '+')
      c.area('light', { x: 52, y: 3, w: 16, h: 14 }, P(60, 12))
      // The wreck on the Teeth.
      for (let k = 0; k < 9; k++) c.set(c.int(32, 50), c.int(26, 38), '#')
      c.ship(36, 28, 14, 7)
      c.area('wreck', { x: 32, y: 24, w: 20, h: 16 }, P(42, 31))
      c.note(P(48, 32), 'The flooded hold (an octopus nests here)')
      // The Drowned Spire: its tip at low tide, and the air-filled nave below.
      c.set(16, 40, 'A')
      c.blob(16, 40, 2, 2, ':', 0, '~')
      c.set(16, 40, '>')
      c.note(P(16, 42), 'The tip of the Drowned Spire, above water at low tide')
      const r = { x: 40, y: 44, w: 28, h: 10 }
      c.inset(r, 'Inside the Drowned Spire: the nave, an air-filled cave of barnacles under the sea')
      c.room(r.x, r.y, r.w, r.h)
      for (let x = r.x + 3; x < r.x + r.w - 4; x += 3) {
        c.set(x, r.y + 2, 'I')
        c.set(x, r.y + r.h - 3, 'I')
      }
      c.scatter(r.x + 1, r.y + 1, r.w - 2, r.h - 2, '~', 0.2, '.')
      c.set(r.x + r.w - 2, r.y + 5, '=')
      c.set(r.x + r.w - 4, r.y + 3, 'N')
      c.set(r.x + 1, r.y + 5, '<')
      c.area('spire', { x: 12, y: 36, w: 9, h: 9 }, P(15, 40))
      c.note(P(r.x + r.w - 3, r.y + 5), 'The altar, where Ezra hangs in chains; Mother Brine’s pulpit beside it')
    },
  },

  // ---------- Midsummer: The Shortest Night ----------
  'shortest-night': {
    w: 72,
    h: 56,
    base: ',',
    draw(c) {
      c.scatter(0, 0, 72, 56, ':', 0.04)
      c.path([P(0, 30), P(20, 28), P(34, 26)], 'G', 1, null, 1)
      c.area('downs', { x: 0, y: 0, w: 72, h: 56 }, P(6, 30))
      // The Sarsen Ring: standing stones under lintels, full of firelight.
      c.stones(40, 22, 9)
      c.ring(40, 22, 9, '#', 2)
      c.ring(40, 22, 9, 'I', 4)
      c.blob(40, 22, 2, 2, 'L', 0.2, ',')
      c.set(40, 22, '>')
      c.area('ring', { x: 30, y: 12, w: 21, h: 21 }, P(36, 22))
      c.note(P(40, 21), 'The fire in the middle of the Ring; the way down under the stones')
      // The Long Barrow, a mile off.
      c.blob(12, 47, 10, 4, ':', 0.1)
      c.rect(3, 47, 18, 1, '.')
      c.set(3, 47, '+')
      for (const x of [8, 13]) {
        c.room(x - 1, 44, 3, 3, '.')
        c.room(x - 1, 48, 3, 3, '.')
        c.set(x, 45, 'C')
        c.set(x, 49, 'C')
      }
      c.room(19, 45, 4, 5, '.')
      c.set(19, 47, '+')
      c.set(21, 47, 'C')
      c.path([P(20, 28), P(8, 40), P(3, 47)], 'G', 1, null, 1)
      c.area('barrow', { x: 2, y: 42, w: 22, h: 10 }, P(6, 47))
      c.note(P(21, 46), 'The inner chamber, where Old Sarra holds the door')
      // Under the Stones: the chalk hall, its roof held by the stones' roots.
      const r = { x: 44, y: 38, w: 26, h: 16 }
      c.inset(r, 'Under the Stones: a hall carved in the chalk beneath the Ring, down from its middle')
      c.cave(r.x, r.y, r.w, r.h, { fill: 0.3 })
      c.blob(r.x + 13, r.y + 8, 7, 5, '.', 0.1)
      for (const [x, y] of [[r.x + 9, r.y + 5], [r.x + 17, r.y + 5], [r.x + 9, r.y + 11], [r.x + 17, r.y + 11]]) c.set(x, y, 'I')
      c.set(r.x + 13, r.y + 8, 'I')
      c.blob(r.x + 4, r.y + 8, 1, 1, '.', 0)
      c.path([P(r.x + 4, r.y + 8), P(r.x + 9, r.y + 8)], '.', 1, null)
      c.set(r.x + 3, r.y + 8, '<')
      c.area('under', r, P(r.x + 11, r.y + 8))
      c.note(P(r.x + 14, r.y + 8), 'The central root, where Ysolde coils')
    },
  },

  // ---------- August Bank Holiday: The Carnival of Lost Things ----------
  'carnival-of-lost-things': {
    w: 72,
    h: 56,
    base: ',',
    draw(c) {
      // Bramford: brick streets along the river.
      c.river([P(0, 3), P(72, 4)], 3)
      c.path([P(0, 12), P(72, 12)], 'R', 2)
      c.path([P(36, 12), P(36, 20)], 'R', 2)
      c.houses({ x: 1, y: 6, w: 70, h: 5 }, 9)
      c.houses({ x: 1, y: 14, w: 22, h: 10 }, 3)
      c.houses({ x: 50, y: 14, w: 21, h: 10 }, 3)
      c.area('city', { x: 0, y: 0, w: 72, h: 24 }, P(10, 12))
      // The Carnival of Wonders on the common.
      c.rect(24, 20, 26, 2, 'R')
      c.stalls(4, 26, 4, 2, 's')
      c.stalls(4, 46, 4, 2, 'n')
      c.blob(36, 36, 6, 6, 'R', 0)
      c.ring(36, 36, 5, 'A', 2)
      c.ring(36, 36, 3, 'I', 3)
      c.set(36, 36, 'E')
      c.area('fair', { x: 0, y: 20, w: 72, h: 36 }, P(36, 30))
      c.note(P(36, 37), 'The golden carousel; Mister Marvel’s controls in the middle')
      // The Hall of Mirrors: a striped tent with a maze inside.
      const m = { x: 52, y: 26, w: 17, h: 15 }
      c.room(m.x, m.y, m.w, m.h)
      for (let y = m.y + 2; y < m.y + m.h - 1; y += 2) for (let x = m.x + 1; x < m.x + m.w - 1; x++) if (c.chance(0.55)) c.set(x, y, '#')
      for (let y = m.y + 2; y < m.y + m.h - 1; y += 2) for (let k = 0; k < 2; k++) c.set(c.int(m.x + 1, m.x + m.w - 2), y, c.chance(0.5) ? '?' : '.')
      c.set(m.x, m.y + 1, '+')
      c.set(m.x + m.w - 2, m.y + m.h - 2, '@')
      c.area('mirrors', m, P(m.x + 1, m.y + 1))
      c.note(P(m.x + m.w - 2, m.y + m.h - 2), 'The mirror that leads through to the Lost Hall')
      // The Lost Hall: a grey fairground behind the mirrors.
      const r = { x: 26, y: 46, w: 44, h: 9 }
      c.inset(r, 'The Lost Hall: behind the mirrors, a grey fairground with no end')
      c.rect(r.x, r.y, r.w, r.h, 'M')
      c.stalls(r.x + 2, r.y + 1, 5, 4)
      c.scatter(r.x, r.y, r.w, r.h, 'O', 0.04, 'M')
      c.set(r.x + 1, r.y + r.h - 2, '@')
      c.set(r.x + r.w - 2, r.y + r.h - 2, '+')
      c.area('lost', r, P(r.x + 20, r.y + 6))
      c.note(P(r.x + r.w - 2, r.y + r.h - 2), 'The way out, hung with a cloaker pretending to be a tent flap')
    },
  },

  // ---------- Halloween: The Night the Dead Came Home ----------
  'night-the-dead-came-home': {
    w: 72,
    h: 56,
    base: '~',
    draw(c) {
      // Blackmere: an island in the marsh, reached by one causeway.
      c.scatter(0, 0, 72, 56, 'T', 0.08, '~')
      c.blob(30, 24, 26, 19, ',', 0.25)
      c.path([P(0, 48), P(12, 40), P(20, 34)], 'G', 1, '~T,', 1)
      c.path([P(18, 34), P(30, 26), P(46, 24)], 'R', 1)
      c.houses({ x: 8, y: 8, w: 44, h: 14 }, 7, P(30, 26))
      c.houses({ x: 10, y: 28, w: 20, h: 12 }, 3, P(30, 26))
      c.area('village', { x: 4, y: 5, w: 52, h: 38 }, P(22, 30))
      // St Hild's: flint church, squat tower, the great bell, the churchyard.
      c.church(38, 28, 12, 7, { yard: 3 })
      c.set(36, 30, 'E')
      c.area('church', { x: 32, y: 25, w: 21, h: 13 }, P(44, 31))
      c.note(P(36, 30), 'The bell tower: the great bronze bell, and the vicar and children hiding')
      // The sexton's cottage at the churchyard gate.
      c.house(26, 30, 6, 5, 'e', { table: true, chest: false })
      c.area('sexton', { x: 26, y: 30, w: 6, h: 5 }, P(28, 32))
      // The Marsh Lord's Crypt, under the church.
      const r = { x: 50, y: 42, w: 20, h: 12 }
      c.inset(r, 'The Marsh Lord’s Crypt, under St Hild’s: stairs down behind the altar')
      c.room(r.x, r.y, r.w, r.h)
      for (let x = r.x + 3; x < r.x + r.w - 2; x += 3) {
        c.set(x, r.y + 3, 'I')
        c.set(x, r.y + r.h - 4, 'I')
        c.set(x, r.y + 1, 'C')
        c.set(x, r.y + r.h - 2, 'C')
      }
      c.set(r.x + r.w - 3, r.y + 6, 'C')
      c.set(r.x + 1, r.y + 6, '<')
      c.set(48, 31, '>')
      c.area('crypt', r, P(r.x + 4, r.y + 6))
      c.note(P(r.x + r.w - 4, r.y + 6), 'The Marsh Lord’s broken tomb')
    },
  },

  // ---------- Bonfire Night: Remember, Remember ----------
  'powder-plot': {
    w: 72,
    h: 56,
    base: 'R',
    draw(c) {
      // Lanmouth: a river city of timber and stone, bonfires built in every square.
      c.river([P(0, 46), P(36, 48), P(72, 45)], 4)
      c.bridge(P(20, 42), P(20, 52))
      c.rect(0, 51, 72, 5, ',', 'R')
      for (const [x, y, w, h] of [[2, 2, 14, 9], [20, 2, 12, 8], [52, 2, 18, 8], [2, 14, 10, 10], [2, 28, 12, 10], [56, 14, 14, 8], [56, 26, 14, 12], [18, 34, 14, 6], [40, 36, 12, 5]])
        c.houses({ x, y, w, h }, Math.max(1, Math.floor((w * h) / 30)), undefined, 'R')
      c.blob(44, 6, 2, 2, 'L', 0)
      c.blob(8, 33, 2, 1, 'L', 0)
      c.blob(62, 46, 1, 1, 'L', 0, '~R')
      c.area('city', { x: 0, y: 0, w: 72, h: 56 }, P(36, 30))
      // The Moot Hall on the Market Square.
      c.blob(36, 20, 3, 2, 'L', 0)
      c.hall(26, 24, 20, 9, 'n')
      c.set(27, 31, '>')
      c.area('hall', { x: 26, y: 24, w: 20, h: 9 }, P(30, 28))
      c.note(P(36, 18), 'The great bonfire on the Market Square')
      // The Effigy Yard.
      c.room(4, 40, 14, 10, '.')
      c.set(11, 40, '+')
      c.scatter(5, 41, 12, 8, 'A', 0.18, '.')
      c.scatter(5, 41, 12, 8, ':', 0.15, '.')
      c.area('yard', { x: 4, y: 40, w: 14, h: 10 }, P(8, 44))
      // The Old Cellars, under the Moot Hall.
      const t = { x: 22, y: 1, w: 30, h: 12 }
      c.inset(t, 'The Old Cellars: tunnels under the city, running right under the Moot Hall')
      const rooms = c.rooms(t.x, t.y, t.w, t.h, 4, { min: 4, max: 7 })
      const last = rooms[rooms.length - 1]
      c.rect(last.x, last.y, last.w, last.h, 'C')
      c.rect(last.x + 1, last.y + 1, last.w - 2, last.h - 2, '.')
      c.set(rooms[0].x, rooms[0].y, '<')
      c.area('tunnels', t, P(rooms[0].x + 1, rooms[0].y + 1))
      c.note(P(last.x + 1, last.y + 1), 'Thirty barrels of powder, under the Moot Hall')
    },
  },

  // ---------- Remembrance: The Fields of Red Flowers ----------
  'fields-of-red-flowers': {
    w: 72,
    h: 56,
    base: ',',
    draw(c) {
      // The Vell Plain: grass and red flowers over old trenches and craters.
      for (const [a, b] of [[P(4, 20), P(30, 24)], [P(8, 36), P(40, 34)], [P(30, 48), P(60, 46)]]) c.path([a, b], 'W', 1, ',', 2)
      for (let k = 0; k < 14; k++) {
        const x = c.int(4, 66)
        const y = c.int(4, 52)
        c.blob(x, y, 2, 2, ':', 0.3, ',W')
        c.set(x, y, 'O', ':')
      }
      c.area('plain', { x: 0, y: 0, w: 72, h: 56 }, P(20, 30))
      // The Memorial: a great white arch carved with names.
      c.path([P(10, 8), P(24, 8)], 'R', 3)
      c.rect(15, 5, 4, 1, 'A')
      c.rect(15, 11, 4, 1, 'A')
      c.set(15, 6, 'I')
      c.set(18, 6, 'I')
      c.set(15, 10, 'I')
      c.set(18, 10, 'I')
      c.area('memorial', { x: 8, y: 3, w: 18, h: 10 }, P(17, 8))
      // The King's Tomb, in its chapel at the edge of the plain.
      c.church(6, 44, 10, 7, { tower: false })
      c.set(14, 47, 'C')
      c.set(9, 47, '.')
      c.area('tomb', { x: 6, y: 44, w: 10, h: 7 }, P(11, 47))
      c.note(P(13, 47), 'The king’s tomb, sealed for a hundred years')
      // Fort Ardent: a ruined star fort on the ridge.
      c.blob(56, 18, 12, 11, ':', 0.3)
      const pts = [P(56, 6), P(60, 13), P(68, 14), P(62, 20), P(65, 28), P(56, 23), P(47, 28), P(50, 20), P(44, 14), P(52, 13), P(56, 6)]
      c.path(pts, '#', 1, null)
      c.blob(56, 18, 5, 4, '.', 0)
      for (let k = 0; k < 6; k++) c.set(c.int(46, 66), c.int(8, 27), ':', '#')
      c.set(56, 18, 'N')
      c.area('fort', { x: 44, y: 6, w: 25, h: 23 }, P(55, 19))
      c.note(P(57, 18), 'Skarn’s camp table and ledger')
    },
  },

  // ---------- St Andrew's Day: The Saltire Stone ----------
  'saltire-stone': {
    w: 72,
    h: 56,
    base: '~',
    draw(c) {
      // Dunmore on its sea loch.
      c.rect(0, 0, 24, 56, ',')
      c.blob(14, 28, 6, 12, '~', 0.2)
      c.houses({ x: 1, y: 2, w: 22, h: 14 }, 5)
      c.houses({ x: 1, y: 42, w: 22, h: 12 }, 4)
      c.blob(5, 28, 3, 3, ':', 0.2)
      c.set(5, 28, 'L')
      c.set(10, 22, 'O')
      c.path([P(2, 16), P(2, 42)], 'R', 1)
      c.area('dunmore', { x: 0, y: 0, w: 24, h: 56 }, P(8, 10))
      c.note(P(6, 29), 'The great beacon, cold')
      c.note(P(11, 22), 'The hole where the Saltire Stone stood')
      c.note(P(14, 30), 'The sea loch (the kelpies rise here)')
      // The Winter Sea, full of ice.
      for (let k = 0; k < 16; k++) c.blob(c.int(26, 50), c.int(2, 54), c.int(1, 3), c.int(1, 2), 'J', 0.3)
      c.blob(38, 28, 3, 2, 'J', 0)
      c.area('sea', { x: 24, y: 0, w: 28, h: 56 }, P(36, 20))
      c.note(P(38, 28), 'The frost giant scout’s ice floe')
      // Kaldholm: glaciers and ice cliffs.
      c.blob(62, 28, 12, 26, 'Z', 0.2)
      c.scatter(52, 2, 20, 52, 'J', 0.2, 'Z')
      c.path([P(52, 6), P(50, 28), P(54, 50)], '#', 1, 'Z', 1)
      c.set(51, 30, 'Z')
      c.set(50, 30, 'G')
      c.area('kaldholm', { x: 50, y: 2, w: 22, h: 52 }, P(56, 42))
      // Hrimvald's Hall.
      c.hall(54, 14, 16, 12, 'w', { floor: 'J', end: '=' })
      c.set(66, 18, 'A')
      c.area('hall', { x: 54, y: 14, w: 16, h: 12 }, P(60, 20))
      c.note(P(65, 18), 'The Saltire Stone, planted in the floor beside the ice throne')
    },
  },

  // ---------- Christmas: The Stolen Star ----------
  'stolen-star': {
    w: 72,
    h: 56,
    base: 'Z',
    draw(c) {
      // Wintermere: white stone, lanterns, the cathedral square and its Yule Tree.
      c.rect(0, 34, 34, 22, ',')
      c.rect(10, 42, 14, 8, 'R')
      c.set(17, 46, 'T')
      c.church(18, 50, 12, 5, { tower: false })
      c.houses({ x: 1, y: 35, w: 32, h: 6 }, 4)
      c.houses({ x: 1, y: 42, w: 8, h: 13 }, 2)
      c.area('city', { x: 0, y: 34, w: 34, h: 22 }, P(14, 45))
      c.note(P(17, 45), 'The great Yule Tree on the cathedral square')
      // The road north.
      c.path([P(24, 42), P(20, 24), P(14, 18)], 'R', 1, null, 1)
      // Old Yule's Workshop in the northern snows.
      c.hall(2, 4, 22, 12, 's', { pillars: true, tables: true, end: 'C' })
      c.room(24, 6, 7, 6, '.')
      c.set(24, 9, '+')
      c.scatter(25, 7, 5, 4, 'C', 0.2, '.')
      c.area('workshop', { x: 2, y: 4, w: 29, h: 12 }, P(10, 10))
      // The Frozen Falls: a cliff of ice rising into the clouds.
      c.path([P(14, 18), P(40, 20), P(52, 30)], 'R', 1, null, 1)
      c.path([P(36, 34), P(64, 34)], '#', 2)
      c.rect(48, 32, 4, 4, 'J')
      c.rocks(36, 28, 30, 4, 0.2)
      c.area('pass', { x: 36, y: 20, w: 36, h: 20 }, P(46, 28))
      c.note(P(50, 36), 'The foot of the Frozen Falls: the snow bears’ den')
      c.note(P(50, 30), 'The top of the falls: the giant eagles’ nest, and the clouds beyond')
      // Nimbus's Castle on its cloud.
      c.rect(36, 0, 36, 18, 'M')
      c.path([P(50, 30), P(52, 18)], 'M', 2, null)
      c.room(44, 2, 22, 13, '.')
      for (const [x, y] of [[44, 2], [65, 2], [44, 14], [65, 14]]) c.tower(x, y, 2)
      c.set(54, 14, '+')
      c.rect(48, 5, 14, 1, 'I')
      c.rect(48, 11, 14, 1, 'I')
      c.scatter(46, 6, 18, 5, 'C', 0.25, '.')
      c.set(63, 8, '=')
      c.area('castle', { x: 36, y: 0, w: 36, h: 18 }, P(54, 12))
      c.note(P(62, 8), 'Lord Nimbus’s seat on the mountain of stolen presents')
    },
  },

  // ---------- Boxing Day: The Hollow King ----------
  'hollow-king': {
    w: 72,
    h: 56,
    base: 'Z',
    draw(c) {
      const k = kettlewick(c)
      c.area('town', { x: 0, y: 0, w: 44, h: 56 }, k.square)
      c.area('hall', { x: 10, y: 6, w: 22, h: 11 }, P(15, 11))
      c.note(k.hallDoor, 'The Almanac’s empty oak stand, by the door')
      // The Grey Gap over the frozen river.
      c.path([P(30, k.river), P(42, k.river + 1)], '@', 1, 'J')
      c.area('gap', { x: 30, y: k.river - 2, w: 13, h: 5 }, P(36, k.river - 2))
      // Beyond the gap: the Grey Market, the Hall of Forgotten Days, the Hollow Throne.
      const r = { x: 46, y: 1, w: 25, h: 54 }
      c.inset(r, 'Through the Grey Gap: the grey lands, which are not on any map of the world', P(r.x + 2, r.y + 53))
      c.rect(r.x, r.y, r.w, r.h, 'M')
      c.set(r.x + 12, r.y + r.h - 1, '@')
      c.stalls(r.x + 1, r.y + 38, 5, 2, 's')
      c.stalls(r.x + 1, r.y + 46, 5, 2, 'n')
      c.area('market', { x: r.x, y: r.y + 36, w: r.w, h: 18 }, P(r.x + 12, r.y + 43))
      c.room(r.x + 2, r.y + 14, r.w - 4, 20, '.')
      for (let y = r.y + 16; y < r.y + 32; y += 3) for (let x = r.x + 4; x < r.x + r.w - 4; x += 4) c.set(x, y, 'I')
      c.set(r.x + 12, r.y + 33, '+')
      c.set(r.x + 12, r.y + 14, '+')
      c.area('forgotten', { x: r.x + 2, y: r.y + 14, w: r.w - 4, h: 20 }, P(r.x + 12, r.y + 24))
      c.rect(r.x, r.y, r.w, 13, 'O')
      c.blob(r.x + 12, r.y + 6, 5, 4, '.', 0, 'O')
      c.rect(r.x + 12, r.y + 10, 1, 3, '.')
      c.set(r.x + 12, r.y + 4, '=')
      c.set(r.x + 12, r.y + 3, '*')
      c.area('throne', { x: r.x, y: r.y, w: r.w, h: 13 }, P(r.x + 12, r.y + 8))
      c.note(P(r.x + 12, r.y + 3), 'Boxing Day, hanging above the throne like a captured sun')
    },
  },
}
