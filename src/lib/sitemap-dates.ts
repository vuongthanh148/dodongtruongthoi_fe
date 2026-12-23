// Date helpers for sitemap lastModified. Only real dates: a missing date stays missing.

// Newest of several ISO dates, ignoring missing or unparseable values. Undefined when none is usable.
export function newestDate(dates: (string | undefined | null)[]): string | undefined {
  let best: string | undefined
  let bestTime = -Infinity
  for (const date of dates) {
    if (!date) continue
    const time = Date.parse(date)
    if (Number.isNaN(time)) continue
    if (time > bestTime) {
      bestTime = time
      best = date
    }
  }
  return best
}

// Article dates are dd/mm/yyyy; sitemaps and JSON-LD want yyyy-mm-dd. Undefined when malformed.
export function ddmmyyyyToIso(value: string | undefined): string | undefined {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value ?? '')
  if (!match) return undefined
  const [, dd, mm, yyyy] = match
  return `${yyyy}-${mm}-${dd}`
}
