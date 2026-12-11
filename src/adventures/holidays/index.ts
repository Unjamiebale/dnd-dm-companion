import type { Adventure } from '../types'
import { carnivalOfLostThings, prizeMarrow } from './augustBank'
import { pennyForTheGuy, powderPlot } from './bonfireNight'
import { hollowKing, leftovers } from './boxingDay'
import { cupOfKindness, piperOfGlenbrae } from './burnsNight'
import { hollyfordChristmas, stolenStar, twelveGifts } from './christmas'
import { eggOfDawn, greatEggHunt } from './easter'
import { flowerForMum, longWalkHome } from './mothersDay'
import { keeperOfTheLight, wheresMyBoy } from './fathersDay'
import { gallowsHill, nightTheDeadCameHome, trickOrTreat } from './halloween'
import { greenManSleeps, theOss } from './mayDay'
import { changeling, shortestNight } from './midsummer'
import { lastMinute, resolutions } from './newYear'
import { fieldsOfRedFlowers, lastLetter } from './remembrance'
import { flip, greatFlapjackRace } from './pancakeDay'
import { greatCheeseChase, wishYouWereHere } from './springBank'
import { beastOfTheLoch, saltireStone } from './stAndrews'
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
  shortestNight,
  changeling,
  carnivalOfLostThings,
  prizeMarrow,
  nightTheDeadCameHome,
  trickOrTreat,
  gallowsHill,
  powderPlot,
  pennyForTheGuy,
  fieldsOfRedFlowers,
  lastLetter,
  saltireStone,
  beastOfTheLoch,
  stolenStar,
  hollyfordChristmas,
  twelveGifts,
  hollowKing,
  leftovers,
]
