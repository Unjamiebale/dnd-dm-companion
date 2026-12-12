import { describe, expect, it } from 'vitest'
import * as C from '../tools/combat'
import { xpForCr } from '../srd/convert'

const fight = () =>
  C.start(
    C.addCombatants(C.EMPTY_COMBAT, [
      { name: 'Ana', player: true, init: 20, hp: 10, maxHp: 10 },
      { name: 'Goblin', init: 15, hp: 7, maxHp: 7, xp: 50 },
      { name: 'Goblin', init: 10, hp: 7, maxHp: 7, xp: 50 },
    ]),
  )
const who = (c: C.Combat, name: string) => c.combatants.find((x) => x.name === name)!

describe('dropping to 0 and death saves', () => {
  it('a player at 0 falls unconscious, loses concentration and starts death saves', () => {
    let c = fight()
    const ana = who(c, 'Ana')
    c = C.update(c, ana.id, { conditions: ['Concentrating'] })
    c = C.damage(c, ana.id, 15)
    expect(who(c, 'Ana')).toMatchObject({ hp: 0, conditions: ['Unconscious'], deathSaves: { ok: 0, fail: 0 } })
  })

  it('counts saves: 10+ succeeds, a 1 is two failures, three failures is death', () => {
    let c = C.damage(fight(), who(fight(), 'Ana').id, 0)
    const id = who(c, 'Ana').id
    c = C.damage(c, id, 10)
    c = C.deathSave(c, id, 12, 12)
    expect(who(c, 'Ana').deathSaves).toEqual({ ok: 1, fail: 0 })
    c = C.deathSave(c, id, 1, 1)
    expect(who(c, 'Ana').deathSaves).toEqual({ ok: 1, fail: 2 })
    c = C.damage(c, id, 3) // a hit while down is a failure
    expect(who(c, 'Ana')).toMatchObject({ dead: true, deathSaves: { ok: 1, fail: 3 } })
    expect(C.heal(c, id, 5)).toBe(c) // the dead can't be healed
  })

  it('three successes is stable; a natural 20 or any healing brings them back', () => {
    let c = fight()
    const id = who(c, 'Ana').id
    c = C.damage(c, id, 10)
    for (let i = 0; i < 3; i++) c = C.deathSave(c, id, 15, 15)
    expect(who(c, 'Ana').stable).toBe(true)
    c = C.heal(c, id, 4)
    expect(who(c, 'Ana')).toMatchObject({ hp: 4, conditions: [], deathSaves: undefined, stable: false })
    c = C.damage(c, id, 4)
    c = C.deathSave(c, id, 20, 20)
    expect(who(c, 'Ana')).toMatchObject({ hp: 1, conditions: [] })
  })
})

describe('concentration', () => {
  it('asks for a Con save: DC 10, or half the damage if more', () => {
    let c = fight()
    const g = who(c, 'Goblin 1').id
    c = C.update(c, g, { conditions: ['Concentrating'], hp: 50, maxHp: 50 })
    expect(who(C.damage(c, g, 6), 'Goblin 1').concentrationDc).toBe(10)
    expect(who(C.damage(c, g, 30), 'Goblin 1').concentrationDc).toBe(15)
    expect(who(C.damage(c, g, 50), 'Goblin 1')).toMatchObject({ conditions: [], concentrationDc: null })
  })
})

describe('turns, victory and XP', () => {
  it('skips monsters at 0 HP, but not players who are down', () => {
    let c = fight()
    c = C.damage(c, who(c, 'Goblin 1').id, 7)
    c = C.damage(c, who(c, 'Ana').id, 10)
    c = C.step(c, 1)
    expect(c.activeId).toBe(who(c, 'Goblin 2').id)
    c = C.step(c, 1)
    expect([c.round, c.activeId]).toEqual([2, who(c, 'Ana').id])
  })

  it('knows when every foe is down and shares the XP', () => {
    let c = fight()
    expect(C.allFoesDown(c)).toBe(false)
    c = C.damage(c, who(c, 'Goblin 1').id, 7)
    c = C.damage(c, who(c, 'Goblin 2').id, 9)
    expect(C.allFoesDown(c)).toBe(true)
    expect(C.summary(c)).toMatchObject({ rounds: 1, totalXp: 100, each: 100, players: ['Ana'] })
    expect(C.end(c).combatants.map((x) => x.name)).toEqual(['Ana'])
  })

  it('reads XP from a challenge rating', () => {
    expect(xpForCr('1/4')).toBe(50)
    expect(xpForCr('5')).toBe(1800)
    expect(xpForCr('CR 2 (450 XP)')).toBe(450)
    expect(xpForCr('½')).toBe(100)
    expect(xpForCr('')).toBe(0)
  })
})
