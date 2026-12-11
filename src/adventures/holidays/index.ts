import type { Adventure } from '../types'
import { cupOfKindness, piperOfGlenbrae } from './burnsNight'
import { eggOfDawn, greatEggHunt } from './easter'
import { flowerForMum, longWalkHome } from './mothersDay'
import { keeperOfTheLight, wheresMyBoy } from './fathersDay'
import { greenManSleeps, theOss } from './mayDay'
import { lastMinute, resolutions } from './newYear'
import { flip, greatFlapjackRace } from './pancakeDay'
import { greatCheeseChase, wishYouWereHere } from './springBank'
import { chairOfBards, dragonsUnderTheHill } from './stDavids'
import { knuckerOfFenwold, mummersPlay } from './stGeorges'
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
  knuckerOfFenwold,
  mummersPlay,
  greenManSleeps,
  theOss,
  greatCheeseChase,
  wishYouWereHere,
  keeperOfTheLight,
  wheresMyBoy,
]
