import type { FieldValue, Kind } from './types'

/** A pre-filled new entry, handed from a tool (SRD monster, name generator…) to the edit screen. */
export interface Draft {
  kind: Kind
  name: string
  fields: Record<string, FieldValue>
}

let pending: Draft | null = null

export function setDraft(d: Draft) {
  pending = d
}

export function peekDraft(kind: Kind): Draft | null {
  return pending?.kind === kind ? pending : null
}

export function clearDraft() {
  pending = null
}
