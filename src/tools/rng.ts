/** Returns a whole number from 1 to sides. */
export type Rng = (sides: number) => number

/** Fair dice using the phone's secure random numbers (no modulo bias). */
export const secureRng: Rng = (sides) => {
  const limit = Math.floor(0x1_0000_0000 / sides) * sides
  const buf = new Uint32Array(1)
  do crypto.getRandomValues(buf)
  while (buf[0] >= limit)
  return (buf[0] % sides) + 1
}

export function pick<T>(list: readonly T[], rng: Rng = secureRng): T {
  return list[rng(list.length) - 1]
}
