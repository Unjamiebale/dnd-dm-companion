/** British holidays through the year, in calendar order, for the holiday adventures. */

export interface Holiday {
  id: string
  name: string
  emoji: string
  /** When it falls, in words. */
  when: string
  /** The date in a given year (month 0–11). */
  date: (year: number) => Date
}

/** Easter Sunday (Gregorian), by the anonymous Gregorian algorithm. */
export function easter(year: number): Date {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(year, month - 1, day)
}

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
/** The nth given weekday (0 = Sunday) of a month; n = -1 for the last. */
function nthWeekday(year: number, month: number, weekday: number, n: number): Date {
  if (n > 0) {
    const first = new Date(year, month, 1)
    return new Date(year, month, 1 + ((weekday - first.getDay() + 7) % 7) + (n - 1) * 7)
  }
  const last = new Date(year, month + 1, 0)
  return new Date(year, month, last.getDate() - ((last.getDay() - weekday + 7) % 7))
}
const fixed = (month: number, day: number) => (year: number) => new Date(year, month, day)

export const HOLIDAYS: Holiday[] = [
  { id: 'new-year', name: 'New Year & Hogmanay', emoji: '🎆', when: '31 December – 1 January', date: fixed(0, 1) },
  { id: 'burns-night', name: 'Burns Night', emoji: '🥃', when: '25 January', date: fixed(0, 25) },
  { id: 'valentines', name: 'Valentine’s Day', emoji: '💘', when: '14 February', date: fixed(1, 14) },
  { id: 'pancake-day', name: 'Pancake Day', emoji: '🥞', when: 'Shrove Tuesday, February or March', date: (y) => addDays(easter(y), -47) },
  { id: 'st-davids', name: 'St David’s Day', emoji: '🐉', when: '1 March', date: fixed(2, 1) },
  { id: 'mothers-day', name: 'Mothering Sunday', emoji: '💐', when: 'Three weeks before Easter', date: (y) => addDays(easter(y), -21) },
  { id: 'st-patricks', name: 'St Patrick’s Day', emoji: '☘️', when: '17 March', date: fixed(2, 17) },
  { id: 'easter', name: 'Easter', emoji: '🥚', when: 'March or April', date: easter },
  { id: 'st-georges', name: 'St George’s Day', emoji: '🛡️', when: '23 April', date: fixed(3, 23) },
  { id: 'may-day', name: 'May Day', emoji: '🌸', when: 'First Monday in May', date: (y) => nthWeekday(y, 4, 1, 1) },
  { id: 'spring-bank', name: 'Spring Bank Holiday', emoji: '🧀', when: 'Last Monday in May', date: (y) => nthWeekday(y, 4, 1, -1) },
  { id: 'fathers-day', name: 'Father’s Day', emoji: '🎣', when: 'Third Sunday in June', date: (y) => nthWeekday(y, 5, 0, 3) },
  { id: 'midsummer', name: 'Midsummer', emoji: '☀️', when: '21 June', date: fixed(5, 21) },
  { id: 'august-bank', name: 'August Bank Holiday', emoji: '🎡', when: 'Last Monday in August', date: (y) => nthWeekday(y, 7, 1, -1) },
  { id: 'halloween', name: 'Halloween', emoji: '🎃', when: '31 October', date: fixed(9, 31) },
  { id: 'bonfire-night', name: 'Bonfire Night', emoji: '🔥', when: '5 November (Guy Fawkes Night)', date: fixed(10, 5) },
  { id: 'remembrance', name: 'Remembrance', emoji: '🌺', when: '11 November', date: fixed(10, 11) },
  { id: 'st-andrews', name: 'St Andrew’s Day', emoji: '🏴', when: '30 November', date: fixed(10, 30) },
  { id: 'christmas', name: 'Christmas', emoji: '🎄', when: '25 December', date: fixed(11, 25) },
  { id: 'boxing-day', name: 'Boxing Day', emoji: '🎁', when: '26 December', date: fixed(11, 26) },
]

export const getHoliday = (id: string | undefined) => HOLIDAYS.find((h) => h.id === id)

/** The holidays in the order they come next from `today`, soonest first (today counts as coming up). */
export function upcoming(today = new Date()): { holiday: Holiday; date: Date; days: number }[] {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return HOLIDAYS.map((holiday) => {
    let date = holiday.date(start.getFullYear())
    if (date < start) date = holiday.date(start.getFullYear() + 1)
    return { holiday, date, days: Math.round((date.getTime() - start.getTime()) / 86400000) }
  }).sort((a, b) => a.days - b.days)
}

/** The thread that runs through the holiday campaigns, for groups playing the whole year. */
export const YEAR_OF_FEASTS =
  'Each holiday has one full campaign, and they climb in level through the calendar: start at level 1 at New Year and reach ' +
  'about level 11 by Boxing Day. Every campaign stands alone, but played in order they tell one story, the Year of Feasts: ' +
  'at Hogmanay the Hollow King, a grey fey lord who feeds on forgotten days, tears the Almanac of Feasts apart, and each ' +
  'holiday goes wrong until its lost leaf is found. The one-shots are side stories at many levels, for any evening.'
