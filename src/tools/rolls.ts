import { useSyncExternalStore } from 'react'
import { DiceError, type RollResult, roll } from './dice'
import { persisted } from './persisted'

const HISTORY_SIZE = 40

export const rollHistory = persisted<RollResult[]>('dmc.rolls', [], (raw) => (Array.isArray(raw) ? (raw as RollResult[]) : null))

// The roll shown in the pop-up toast, wherever it was rolled from.
let toast: RollResult | null = null
let toastTimer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function useToast(): RollResult | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => toast,
  )
}

export function dismissToast() {
  clearTimeout(toastTimer)
  toast = null
  emit()
}

/** Roll, add to history, and optionally pop up the result. Throws DiceError for bad input. */
export function rollDice(expr: string, opts: { label?: string; showToast?: boolean } = {}): RollResult {
  const result = roll(expr, { label: opts.label })
  rollHistory.set([result, ...rollHistory.get()].slice(0, HISTORY_SIZE))
  if (opts.showToast) {
    clearTimeout(toastTimer)
    toast = result
    emit()
    toastTimer = setTimeout(dismissToast, 6000)
  }
  return result
}

/** Roll from a tap on rules text and pop up the result; ignores text that isn't a valid roll. */
export function rollFromText(expr: string, label?: string) {
  try {
    rollDice(expr, { label, showToast: true })
  } catch (err) {
    if (!(err instanceof DiceError)) throw err
  }
}
