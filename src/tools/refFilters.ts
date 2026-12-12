import { persisted } from './persisted'

// Reference search and filters are remembered so coming back from a page keeps your place.
export const NO_FILTERS = { query: '', cr: '', type: '', level: '', cls: '', rarity: '', src: '', ch: '' }
// Older saves lack the newer filters; fill them in.
export const filters = persisted('dmc.refFilters', NO_FILTERS, (raw) => (raw && typeof raw === 'object' ? { ...NO_FILTERS, ...raw } : null))
export type Filters = ReturnType<typeof filters.get>

/** Open the spell list showing one class's spells ('' for all): call it just before following a link there. */
export function showSpellsFor(cls: string, characterId?: string) {
  filters.set({ ...filters.get(), query: '', level: '', cls })
  if (characterId) spellTarget.set({ id: characterId })
}

/** The character whose spell list was opened last, offered first by "Add to character" on spell pages. */
export const spellTarget = persisted<{ id: string }>('dmc.spellTarget', { id: '' }, (raw) =>
  raw && typeof raw === 'object' && typeof (raw as { id?: unknown }).id === 'string' ? { id: (raw as { id: string }).id } : null,
)
