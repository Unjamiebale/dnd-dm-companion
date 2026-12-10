import { describe, expect, it } from 'vitest'
import { DiceError, average, d20Expr, roll } from '../tools/dice'
import { secureRng } from '../tools/rng'

/** Rng that returns the given values in order. */
const seq = (...values: number[]) => {
  let i = 0
  return () => values[i++ % values.length]
}

describe('dice', () => {
  it('adds dice and modifiers', () => {
    const r = roll('2d6 + 5', { rng: seq(3, 4) })
    expect(r.total).toBe(12)
    expect(r.expr).toBe('2d6 + 5')
  })

  it('handles subtraction, unicode minus, bare d and d%', () => {
    expect(roll('d20 − 2', { rng: seq(10) }).total).toBe(8)
    expect(roll('1d8-1d4', { rng: seq(6, 3) }).total).toBe(3)
    expect(roll('d%', { rng: seq(42) }).parts[0].sides).toBe(100)
  })

  it('keeps highest or lowest', () => {
    expect(roll('4d6kh3', { rng: seq(1, 5, 3, 6) }).total).toBe(14)
    expect(roll('2d20kl1', { rng: seq(17, 4) }).total).toBe(4)
    expect(roll('2d20kh1', { rng: seq(5, 5) }).parts[0].rolls!.filter((r) => r.kept)).toHaveLength(1)
  })

  it('flags natural 20 and 1 on d20 rolls', () => {
    expect(roll('1d20+5', { rng: seq(20) }).crit).toBe('hit')
    expect(roll('2d20kl1', { rng: seq(20, 1) }).crit).toBe('miss')
    expect(roll('2d20', { rng: seq(20, 20) }).crit).toBeUndefined()
    expect(roll('1d6', { rng: seq(1) }).crit).toBeUndefined()
  })

  it.each(['', 'abc', '2d6++3', '0d6', '1000d6', '1d1', '3d6kh4', '2d6 3'])('rejects %j', (bad) => {
    expect(() => roll(bad)).toThrow(DiceError)
  })

  it('builds d20 expressions', () => {
    expect(d20Expr(0)).toBe('1d20')
    expect(d20Expr(5, 'adv')).toBe('2d20kh1+5')
    expect(d20Expr(-1, 'dis')).toBe('2d20kl1-1')
  })

  it('averages like stat blocks', () => {
    expect(average('2d6 + 5')).toBe(12)
    expect(average('20d10+40')).toBe(150)
    expect(average('1d4')).toBe(2)
    expect(average('nope')).toBeNull()
  })

  it('secure rng stays in range and hits every face', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 2000; i++) {
      const v = secureRng(6)
      expect(v).toBeGreaterThanOrEqual(1)
      expect(v).toBeLessThanOrEqual(6)
      seen.add(v)
    }
    expect(seen.size).toBe(6)
  })
})
