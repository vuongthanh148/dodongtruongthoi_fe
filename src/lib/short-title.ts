// Product name as printed on a card: drops a leading "Tranh Đồng " (the whole shop is tranh đồng). Case-insensitive.
// Alt text and aria-labels keep the full title. Pure, so it can be unit-tested with `node --test`.
export function shortTitle(title: string): string {
  const rest = title.replace(/^\s*tranh\s+đồng\s+/i, '').trim()
  return rest || title.trim()
}

/** For display only: the last two words stay on one line, so a wrapped name never ends in a single word. */
export function keepLastWords(title: string): string {
  return title.replace(/ (?=[^ ]+$)/, '\u00a0')
}
