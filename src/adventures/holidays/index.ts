import type { Adventure } from '../types'
import { cupOfKindness, piperOfGlenbrae } from './burnsNight'
import { lastMinute, resolutions } from './newYear'
import { flip, greatFlapjackRace } from './pancakeDay'
import { heartsOfLarkspur, ladyOfStone } from './valentines'

/** Every holiday adventure, in calendar order (see ../holidays.ts). */
export const HOLIDAY_ADVENTURES: Adventure[] = [
  lastMinute,
  resolutions,
  piperOfGlenbrae,
  cupOfKindness,
  heartsOfLarkspur,
  ladyOfStone,
  greatFlapjackRace,
  flip,
]
