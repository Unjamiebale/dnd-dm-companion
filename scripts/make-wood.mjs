// Draws the tavern floorboards behind every page: planks of slightly different wood, with board ends
// (the lines across) at random heights, nail heads, and a little grain. Seeded, so it comes out the
// same every time. Run with: npm run wood
import { writeFileSync } from 'node:fs'

const PLANK = 74 // plank width in px
const PLANKS = 6
const W = PLANK * PLANKS
const H = 900

let seed = 20261212
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648)
const between = (a, b) => a + rnd() * (b - a)
const r1 = (n) => Math.round(n * 10) / 10

const tones = ['#2e2016', '#2b1d14', '#33241a', '#291b12', '#30221a', '#2c1f15']
const out = []
out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`)

for (let p = 0; p < PLANKS; p++) {
  const x = p * PLANK
  // Board ends: one to three per plank, staggered so neighbours never line up. The pattern repeats
  // every H px, so a board can run off the bottom and carry on at the top.
  const ends = []
  const n = 1 + Math.floor(rnd() * 3)
  for (let i = 0; i < n; i++) ends.push(Math.round(between(40, H - 40)))
  ends.sort((a, b) => a - b)
  for (let i = 1; i < ends.length; i++) if (ends[i] - ends[i - 1] < 140) ends[i] = Math.min(H - 30, ends[i - 1] + 140)
  // Each board between two ends gets its own shade.
  const cuts = [0, ...ends, H]
  for (let i = 0; i < cuts.length - 1; i++) {
    const tone = tones[Math.floor(rnd() * tones.length)]
    out.push(`<rect x="${x}" y="${cuts[i]}" width="${PLANK}" height="${cuts[i + 1] - cuts[i]}" fill="${tone}"/>`)
  }
  // Grain: a few long, gently wavy lines.
  for (let g = 0; g < 4; g++) {
    const gx = x + between(8, PLANK - 8)
    const wob = between(2, 5)
    let d = `M${r1(gx)} 0`
    for (let y = 0; y < H; y += 150) d += ` q${r1(rnd() > 0.5 ? wob : -wob)} 75 0 150`
    out.push(`<path d="${d}" fill="none" stroke="#000" stroke-opacity="${r1(between(0.08, 0.16) * 100) / 100}" stroke-width="1"/>`)
  }
  // A knot or two.
  if (rnd() > 0.45) {
    const kx = r1(x + between(16, PLANK - 16))
    const ky = r1(between(30, H - 30))
    out.push(`<ellipse cx="${kx}" cy="${ky}" rx="${r1(between(3, 6))}" ry="${r1(between(7, 12))}" fill="#1a110b" fill-opacity="0.45"/>`)
    out.push(`<ellipse cx="${kx}" cy="${ky}" rx="${r1(between(6, 9))}" ry="${r1(between(13, 18))}" fill="none" stroke="#000" stroke-opacity="0.18"/>`)
  }
  // The lines across: a dark gap with a lit edge below, and two nail heads either side.
  for (const y of ends) {
    out.push(`<rect x="${x}" y="${y - 1}" width="${PLANK}" height="3" fill="#120b07"/>`)
    out.push(`<rect x="${x}" y="${y + 2}" width="${PLANK}" height="1" fill="#f3d38f" fill-opacity="0.07"/>`)
    for (const ny of [y - 9, y + 10]) {
      for (const nx of [x + 12, x + PLANK - 12]) out.push(`<circle cx="${nx}" cy="${ny}" r="1.8" fill="#0d0805" fill-opacity="0.8"/>`)
    }
  }
  // The seam down the side of the plank: dark gap, lit edge.
  out.push(`<rect x="${x}" y="0" width="3" height="${H}" fill="#120b07"/>`)
  out.push(`<rect x="${x + 3}" y="0" width="1" height="${H}" fill="#f3d38f" fill-opacity="0.06"/>`)
}
out.push('</svg>')
writeFileSync('src/assets/wood.svg', out.join('\n') + '\n')
console.log(`src/assets/wood.svg (${out.join('').length} bytes)`)
