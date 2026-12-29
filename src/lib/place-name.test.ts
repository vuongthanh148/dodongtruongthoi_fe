import a from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { MAP_COORDS, STORES } from './constants.ts'

// Owner's correction, 29/12/2026: Cơ sở 2 is in "Thường Vũ". Any other marks, casing or missing marks are a spelling mistake.
const RIGHT = ['thường vũ']
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : /\.(tsx?|css|txt|json|md)$/.test(f.name) ? [join(dir, f.name)] : []))
}

test('Thường Vũ is spelled one way everywhere', () => {
  const wrong: string[] = []
  for (const file of [...files('src'), 'public/llms.txt']) {
    const text = readFileSync(file, 'utf8').normalize('NFC')
    // Two words whose letters without marks are t-h-u-o-n-g and v-u.
    // The lookahead tries every word as the first one, so a word in front never hides a pair.
    for (const [, pair] of text.matchAll(/(?<!\p{L})(?=(\p{L}+[\s_-]?\p{L}+))/gu)) {
      if (/^thuong[\s_-]?vu$/.test(plain(pair)) && !RIGHT.includes(pair.toLowerCase())) wrong.push(`${file}: ${pair}`)
    }
  }
  a.deepEqual(wrong, [])
})

test('the map shows a pin only, and directions go to the same point', () => {
  const embed = new URL(STORES[0].mapEmbedUrl)
  a.equal(embed.origin + embed.pathname, 'https://www.google.com/maps')
  // Nothing but coordinates: a place name or a place id brings Google's own card back.
  a.deepEqual([...embed.searchParams.keys()].sort(), ['hl', 'output', 'q', 'z'])
  a.equal(embed.searchParams.get('q'), MAP_COORDS)
  a.equal(embed.searchParams.get('output'), 'embed')
  a.ok(Number(embed.searchParams.get('z')) >= 16)

  const directions = new URL(STORES[0].mapUrl)
  a.equal(directions.origin + directions.pathname, 'https://www.google.com/maps/dir/')
  a.equal(directions.searchParams.get('destination'), MAP_COORDS)

  // No other file brings its own Google map.
  const others = files('src').filter((f) => !/constants\.ts$|place-name\.test\.ts$/.test(f) && /google\.[a-z.]+\/maps|maps\.app\.goo/.test(readFileSync(f, 'utf8')))
  a.deepEqual(others, [])
})
