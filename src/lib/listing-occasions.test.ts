import test from 'node:test'
import { strict as a } from 'node:assert'
import { ALL_OCCASION, DIPS, OCCASIONS, inOccasion, metaList, occasionIndex } from './listing-occasions.ts'

test('every id appears once', () => {
  const ids = OCCASIONS.map((o) => o.id)
  a.equal(new Set(ids).size, ids.length)
  a.deepEqual(ids, ['all', 'tan-gia', 'phong-tho', 'bo-me', 'khai-truong'])
})

test('labels are exact, and "Treo phòng khách" is gone', () => {
  a.deepEqual(OCCASIONS.map((o) => o.label), ['Tất cả', 'Quà tân gia', 'Tranh phòng thờ', 'Quà mừng thọ', 'Quà khai trương'])
  a.deepEqual(DIPS.map((o) => o.meta), ['Cội Nguồn · Chim Công', 'Vinh Quy · Cội Nguồn', 'Cội Nguồn · Ngọc Đường', 'Mã Đáo · Thuận Buồm'])
})

test('?dip= finds the chip', () => {
  a.equal(occasionIndex('tan-gia'), 1)
  a.equal(occasionIndex('khai-truong'), 4)
  a.equal(OCCASIONS[occasionIndex('phong-tho')].label, 'Tranh phòng thờ')
})

test('unknown or missing dip falls back to all', () => {
  a.equal(occasionIndex('khong-co'), 0)
  a.equal(occasionIndex(''), 0)
  a.equal(occasionIndex(null), 0)
  a.equal(occasionIndex(undefined), 0)
})

test('inOccasion', () => {
  a.ok(inOccasion('anything', ALL_OCCASION))
  a.ok(inOccasion('chim-cong', DIPS[0]))
  a.ok(!inOccasion('chim-cong', DIPS[1]))
})

test('metaList joins with a comma', () => {
  a.equal(metaList(DIPS[2]), 'Cội Nguồn, Ngọc Đường')
})
