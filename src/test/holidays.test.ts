import { describe, expect, it } from 'vitest'
import { ADVENTURES } from '../adventures'
import { HOLIDAYS, easter, getHoliday, upcoming } from '../adventures/holidays'

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const on = (id: string, year: number) => ymd(getHoliday(id)!.date(year))

describe('holiday calendar', () => {
  it('works out Easter and the days that hang off it', () => {
    expect(ymd(easter(2025))).toBe('2025-04-20')
    expect(ymd(easter(2026))).toBe('2026-04-05')
    expect(ymd(easter(2027))).toBe('2027-03-28')
    expect(on('pancake-day', 2026)).toBe('2026-02-17')
    expect(on('mothers-day', 2026)).toBe('2026-03-15')
  })

  it('finds the bank holidays and Father’s Day', () => {
    expect(on('may-day', 2026)).toBe('2026-05-04')
    expect(on('spring-bank', 2026)).toBe('2026-05-25')
    expect(on('august-bank', 2026)).toBe('2026-08-31')
    expect(on('fathers-day', 2026)).toBe('2026-06-21')
  })

  it('lists what is coming up next, wrapping into the new year', () => {
    const next = upcoming(new Date(2026, 11, 11))
    expect(next[0]).toMatchObject({ days: 14 })
    expect(next[0].holiday.id).toBe('christmas')
    expect(next[2].holiday.id).toBe('new-year')
    expect(next[2].date.getFullYear()).toBe(2027)
    expect(upcoming(new Date(2026, 11, 25))[0].days).toBe(0)
  })
})

describe('holiday adventures', () => {
  const holiday = ADVENTURES.filter((a) => a.holiday)
  it('each names a real holiday and a format', () => {
    for (const a of holiday) {
      expect(getHoliday(a.holiday), a.id).toBeDefined()
      expect(['Campaign', 'One-shot'], a.id).toContain(a.format)
    }
  })
  it('gives every holiday that has adventures exactly one campaign, climbing in level through the year', () => {
    let last = 0
    for (const h of HOLIDAYS) {
      const list = holiday.filter((a) => a.holiday === h.id)
      if (!list.length) continue
      const camps = list.filter((a) => a.format === 'Campaign')
      expect(camps, h.id).toHaveLength(1)
      const start = Number(camps[0].levels.split(/[–-]/)[0])
      expect(start, h.id).toBeGreaterThanOrEqual(last)
      last = start
    }
  })
  it('has unique ids', () => {
    expect(new Set(ADVENTURES.map((a) => a.id)).size).toBe(ADVENTURES.length)
  })
})
