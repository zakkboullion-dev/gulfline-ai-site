import type { ItemKind } from './types'

// Records for the same item share a key, so "A-724820LP" and "A724820LP" are one part.
// Items without a part number (labor, freight, fees) group by kind and plain name.

const norm = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '')

export function itemKey(kind: ItemKind, partNumber: string | null | undefined, name: string) {
  if (partNumber && norm(partNumber)) return `part:${norm(partNumber)}`
  if (kind === 'labor' || kind === 'engineering' || kind === 'freight') return kind
  return `${kind}:${name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}`
}
