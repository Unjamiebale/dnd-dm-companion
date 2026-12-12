import { persisted } from './persisted'

// Reference search and filters are remembered so coming back from a page keeps your place.
export const NO_FILTERS = { query: '', cr: '', type: '', level: '', cls: '', rarity: '', src: '', ch: '' }
// Older saves lack the newer filters; fill them in.
export const filters = persisted('dmc.refFilters', NO_FILTERS, (raw) => (raw && typeof raw === 'object' ? { ...NO_FILTERS, ...raw } : null))
export type Filters = ReturnType<typeof filters.get>

/** Open the spell list showing one class's spells ('' for all): call it just before following a link there. */
export function showSpellsFor(cls: string) {
  filters.set({ ...filters.get(), query: '', level: '', cls })
}
