import type { Adventure } from '../types'
import { cupOfKindness, piperOfGlenbrae } from './burnsNight'
import { eggOfDawn, greatEggHunt } from './easter'
import { flowerForMum, longWalkHome } from './mothersDay'
import { lastMinute, resolutions } from './newYear'
import { flip, greatFlapjackRace } from './pancakeDay'
import { chairOfBards, dragonsUnderTheHill } from './stDavids'
import { endOfTheRainbow, serpentsReturn } from './stPatricks'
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
  dragonsUnderTheHill,
  chairOfBards,
  longWalkHome,
  flowerForMum,
  serpentsReturn,
  endOfTheRainbow,
  eggOfDawn,
  greatEggHunt,
]
