import { describe, expect, it } from 'vitest'
import * as C from '../tools/combat'

const names = (c: C.Combat) => C.ordered(c).map((x) => x.name)

describe('combat', () => {
  it('numbers repeated monsters but not players', () => {
    let c = C.addCombatants(C.EMPTY_COMBAT, [{ name: 'Goblin' }])
    c = C.addCombatants(c, [{ name: 'Goblin' }, { name: 'Goblin' }, { name: 'Ana', player: true }])
    expect(c.combatants.map((x) => x.name)).toEqual(['Goblin 1', 'Goblin 2', 'Goblin 3', 'Ana'])
    c = C.addCombatants(c, [{ name: 'Goblin' }])
    expect(c.combatants.at(-1)!.name).toBe('Goblin 4')
  })

  it('orders by initiative, then modifier, then players, unrolled last', () => {
    const c = C.addCombatants(C.EMPTY_COMBAT, [
      { name: 'A', init: 12, initMod: 1 },
      { name: 'B', init: 15 },
      { name: 'C', init: 12, initMod: 3 },
      { name: 'D' },
      { name: 'P', init: 12, initMod: 1, player: true },
    ])
    expect(names(c)).toEqual(['B', 'C', 'P', 'A', 'D'])
  })

  it('steps turns and counts rounds', () => {
    let c = C.addCombatants(C.EMPTY_COMBAT, [{ name: 'A', init: 20 }, { name: 'B', init: 10 }])
    c = C.start(c)
    expect([c.round, c.activeId]).toEqual([1, c.combatants[0].id])
    c = C.step(c, 1)
    c = C.step(c, 1)
    expect([c.round, c.activeId]).toEqual([2, c.combatants[0].id])
    c = C.step(c, -1)
    expect([c.round, c.activeId]).toEqual([1, c.combatants[1].id])
    const first = C.step(C.start(c), -1)
    expect(first.round).toBe(1)
  })

  it('passes the turn on when the active combatant is removed', () => {
    let c = C.start(C.addCombatants(C.EMPTY_COMBAT, [{ name: 'A', init: 20 }, { name: 'B', init: 10 }]))
    c = C.remove(c, c.combatants[0].id)
    expect(c.activeId).toBe(c.combatants[0].id)
    c = C.remove(c, c.combatants[0].id)
    expect(c.activeId).toBeNull()
  })

  it('takes damage from temp HP first, heals up to max', () => {
    let c = C.addCombatants(C.EMPTY_COMBAT, [{ name: 'A', hp: 10, maxHp: 10 }])
    const id = c.combatants[0].id
    c = C.setTemp(c, id, 5)
    c = C.setTemp(c, id, 3)
    expect(c.combatants[0].temp).toBe(5)
    c = C.damage(c, id, 7)
    expect([c.combatants[0].temp, c.combatants[0].hp]).toEqual([0, 8])
    c = C.damage(c, id, 50)
    expect(c.combatants[0].hp).toBe(0)
    expect(C.hpState(c.combatants[0])).toBe('down')
    c = C.heal(c, id, 99)
    expect(c.combatants[0].hp).toBe(10)
  })

  it('rolls initiative for monsters within d20 + modifier', () => {
    let c = C.addCombatants(C.EMPTY_COMBAT, [{ name: 'M', initMod: 3 }, { name: 'P', player: true }])
    c = C.rollInitiative(c, 'monsters')
    expect(c.combatants[0].init).toBeGreaterThanOrEqual(4)
    expect(c.combatants[0].init).toBeLessThanOrEqual(23)
    expect(c.combatants[1].init).toBeNull()
  })

  it('ending keeps players with fresh state', () => {
    let c = C.addCombatants(C.EMPTY_COMBAT, [{ name: 'M', init: 3 }, { name: 'P', player: true, init: 9, conditions: ['Prone'] }])
    c = C.end(C.start(c))
    expect(c).toMatchObject({ round: 0, activeId: null })
    expect(c.combatants).toHaveLength(1)
    expect(c.combatants[0]).toMatchObject({ name: 'P', init: null, conditions: [] })
  })
})

describe('adding during a fight', () => {
  it('rolls initiative for monsters that join after combat starts', async () => {
    const { addToCombat } = await import('../tools/combatActions')
    C.combatStore.set(C.start(C.addCombatants(C.EMPTY_COMBAT, [{ name: 'Ana', player: true, init: 12 }])))
    addToCombat([{ name: 'Bandit', initMod: 1 }, { name: 'Bo', player: true }], { open: false })
    const [, bandit, bo] = C.combatStore.get().combatants
    expect(bandit.init).toBeGreaterThanOrEqual(2)
    expect(bandit.init).toBeLessThanOrEqual(21)
    expect(bo.init).toBeNull()
  })
})
