import type { AdvItem } from '../types'

/**
 * The Year of Feasts: the thread through the holiday campaigns. At Hogmanay the Hollow King tears the
 * Almanac of Feasts; each campaign's problem is fed by one lost leaf, and finding it puts that feast right.
 */

/** The Almanac leaf found at the end of a holiday campaign. */
export function leaf(feast: string, gift: string): AdvItem {
  return {
    key: 'leaf',
    name: `Leaf of the Almanac: ${feast}`,
    type: 'Wondrous item (Year of Feasts)',
    rarity: 'Uncommon',
    description:
      `A page of thick, gold-edged vellum covered in tiny moving pictures of ${feast}. It is warm to the touch and smells faintly of that feast. ` +
      `While carried: ${gift} If you are playing the Year of Feasts, keep it: the leaves are needed at the end of the year.`,
  }
}

/** The paragraph every holiday campaign's "How to run it" ends with. */
export function yearNote(where: string): string {
  return (
    '**The Year of Feasts (optional).** This campaign stands alone, but it is also one step of a year-long story. At Hogmanay the Hollow King, ' +
    'a grey fey lord who feeds on forgotten days, tore the Almanac of Feasts and scattered its leaves; wherever a leaf lands, that feast goes wrong. ' +
    `Here, the leaf is ${where} If you are not playing the whole year, the leaf is simply a pretty magic page and the grey figure is an unexplained omen.`
  )
}
