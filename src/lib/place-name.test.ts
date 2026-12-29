import a from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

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
