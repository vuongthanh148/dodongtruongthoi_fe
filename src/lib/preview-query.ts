// /preview?painting=<product id>&size=127x237 -> which painting and size to show. Pure (no '@/' imports) so `node --test` can run it.
import { ROOM_SIZES, parseSizeParam } from './room-fit.ts'

export const PREVIEW_DEFAULT_PAINTING = 'coi-nguon-que-huong'
export const PREVIEW_DEFAULT_SIZE = 1 // 127×237

export interface PreviewSelection {
  id: string
  sizeIndex: number
}

/** A bad or missing painting falls back to the default one (or the first available); a bad or missing size to 127×237. */
export function parsePreviewQuery(
  query: { painting?: string | string[] | null; size?: string | string[] | null },
  availableIds: readonly string[]
): PreviewSelection {
  const one = (v: string | string[] | null | undefined) => (Array.isArray(v) ? v[0] : v) ?? null
  const painting = one(query.painting)
  const id =
    painting && availableIds.includes(painting)
      ? painting
      : availableIds.includes(PREVIEW_DEFAULT_PAINTING)
        ? PREVIEW_DEFAULT_PAINTING
        : (availableIds[0] ?? PREVIEW_DEFAULT_PAINTING)
  return { id, sizeIndex: parseSizeParam(one(query.size)) ?? PREVIEW_DEFAULT_SIZE }
}

/** '/preview?painting=coi-nguon-que-huong&size=127x237' */
export function buildPreviewPath(id: string, sizeIndex: number): string {
  const size = ROOM_SIZES[sizeIndex] ?? ROOM_SIZES[PREVIEW_DEFAULT_SIZE]
  return `/preview?painting=${encodeURIComponent(id)}&size=${size.param}`
}
