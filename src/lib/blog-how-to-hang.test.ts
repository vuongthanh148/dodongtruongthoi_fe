import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { HANG_ARTICLE, HOW_TO_HANG_POST } from './blog-how-to-hang.ts'

test('the hanging article has an English slug, its date and a custom body', () => {
  assert.equal(HOW_TO_HANG_POST.id, 'how-to-hang-a-painting')
  assert.equal(HOW_TO_HANG_POST.date, '22/12/2026')
  assert.equal(HOW_TO_HANG_POST.tag, 'Kinh nghiệm')
  assert.equal(HOW_TO_HANG_POST.custom, 'how-to-hang')
  assert.equal(HOW_TO_HANG_POST.heroImage?.src, '/craft-detail/khung-go-va-nen-dong.jpg')
})

test('meta description is the first sentence of the intro and at most 160 characters', () => {
  const desc = HOW_TO_HANG_POST.metaDescription ?? ''
  assert.ok(desc.length > 0 && desc.length <= 160, `length ${desc.length}`)
  assert.ok(HOW_TO_HANG_POST.body.intro.startsWith(desc))
})

test('the excerpt is the intro without link markup', () => {
  assert.ok(!/\]\(/.test(HOW_TO_HANG_POST.excerpt))
  assert.equal(HOW_TO_HANG_POST.excerpt, HOW_TO_HANG_POST.body.intro)
})

test('the article has six steps and three wall types, and its links are internal', () => {
  assert.equal(HANG_ARTICLE.steps.items.length, 6)
  assert.equal(HANG_ARTICLE.walls.items.length, 3)
  const all = JSON.stringify(HANG_ARTICLE)
  for (const m of all.matchAll(/\]\(([^)]*)\)/g)) assert.ok(m[1].startsWith('/'), m[1])
  assert.ok(all.includes('/preview?painting=coi-nguon-que-huong'))
})

test('no phone number is written with spaces', () => {
  assert.ok(!/0912 ?015 ?596/.test(JSON.stringify(HANG_ARTICLE)))
})

test('BLOG_POSTS lists the hanging article second, after how-to-choose', () => {
  const src = readFileSync(new URL('./content-data.ts', import.meta.url), 'utf8')
  const list = src.slice(src.indexOf('export const BLOG_POSTS'))
  const order = ['CHOOSE_COI_NGUON_POST', 'HOW_TO_HANG_POST', 'MEANING_OF_COI_NGUON_POST', 'GIFTS_FOR_PARENTS_POST', 'HOUSEWARMING_GIFTS_POST']
  const at = order.map((k) => list.indexOf(k))
  assert.deepEqual([...at].sort((a, b) => a - b), at)
  assert.ok(at.every((i) => i >= 0))
})
