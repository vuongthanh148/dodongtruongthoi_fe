import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// The shop does not offer names or logos on paintings (owner, 28 Dec 2026): no page text may promise it.
// Other uses of the word stay: "Khung Chạm Khắc" (a frame), "khắc họa", "khắc hoa văn" (craft).
test('no page text offers engraving', () => {
  const files = [
    join('public', 'llms.txt'),
    ...readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.tsx?$/.test(f) && !f.includes('.test.'))
      .map((f) => join('src', f)),
  ]
  const hits = files.filter((f) => /khắc (tên|logo|chữ)|(chữ|nội dung) (cần|muốn) khắc|engrav/i.test(readFileSync(f, 'utf8').normalize('NFC')))
  assert.deepEqual(hits, [])
})
