import a from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { galleryPhotos } from './gallery-photos.ts'

const img = (image_id: string) => ({ id: `row-${image_id}`, image_id, url: `https://x/${image_id}.jpg` })
const FRONT = '588baad5-24e2-4797-8ca3-e944b139c757'
const WALL = '41f7284b-8468-4a7d-adb2-74092d60aa86'

test('Cội Nguồn: known photos by id, unknown ones by number, close-ups last', () => {
  a.deepEqual(
    galleryPhotos('coi-nguon-que-huong', [img(FRONT), img('new'), img(WALL)]).map((p) => p.label),
    ['Chính diện', 'Ảnh 2', 'Treo trên tường', 'Nét chạm nổi', 'Khung gỗ']
  )
})

test('other paintings show only their own photos', () => {
  a.deepEqual(galleryPhotos('ma-dao-thanh-cong', [img(FRONT)]).map((p) => p.label), ['Ảnh 1'])
})

test('no photo: nothing is added', () => a.deepEqual(galleryPhotos('coi-nguon-que-huong', []), []))

test('the close-ups exist in /public', () => {
  for (const p of galleryPhotos('coi-nguon-que-huong', [img(FRONT)]).slice(1)) a.ok(existsSync(`public${p.url}`), p.url)
})
