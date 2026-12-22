// Search text matching that ignores Vietnamese diacritics and case: "coi nguon" finds "Cội Nguồn".
// Pure (no imports) so it can be unit-tested with `node --test`.

/** Lowercase, no diacritics, đ -> d, single spaces. */
export function normalizeSearch(text: string | null | undefined): string {
  return (text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLocaleLowerCase('vi')
    .replace(/\s+/g, ' ')
    .trim()
}

/** True when the normalised query is part of the normalised text. An empty query matches nothing. */
export function matchesSearch(text: string | null | undefined, query: string): boolean {
  const q = normalizeSearch(query)
  return q !== '' && normalizeSearch(text).includes(q)
}

/** True when the query is part of any of the fields (title, subtitle). */
export function matchesAny(fields: ReadonlyArray<string | null | undefined>, query: string): boolean {
  return fields.some((f) => matchesSearch(f, query))
}
