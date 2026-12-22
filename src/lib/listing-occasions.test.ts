import test from 'node:test'
import { strict as a } from 'node:assert'
import { ALL_OCCASION, GIFT_OCCASIONS, OCCASIONS, inOccasion, metaList, occasionIndex } from './listing-occasions.ts'

test('every id appears once', () => {
  const ids = OCCASIONS.map((o) => o.id)
  a.equal(new Set(ids).size, ids.length)
  a.deepEqual(ids, ['all', 'housewarming', 'altar-room', 'longevity', 'grand-opening'])
})

test('labels are exact, and "Treo phòng khách" is gone', () => {
  a.deepEqual(OCCASIONS.map((o) => o.label), ['Tất cả', 'Quà tân gia', 'Tranh phòng thờ', 'Quà mừng thọ', 'Quà khai trương'])
  a.deepEqual(GIFT_OCCASIONS.map((o) => o.meta), ['Cội Nguồn · Chim Công', 'Vinh Quy · Cội Nguồn', 'Cội Nguồn · Ngọc Đường', 'Mã Đáo · Thuận Buồm'])
})

test('?occasion= finds the chip', () => {
  a.equal(occasionIndex('housewarming'), 1)
  a.equal(occasionIndex('grand-opening'), 4)
  a.equal(OCCASIONS[occasionIndex('altar-room')].label, 'Tranh phòng thờ')
})

test('unknown or missing occasion falls back to all', () => {
  a.equal(occasionIndex('khong-co'), 0)
  a.equal(occasionIndex(''), 0)
  a.equal(occasionIndex(null), 0)
  a.equal(occasionIndex(undefined), 0)
})

test('inOccasion', () => {
  a.ok(inOccasion('anything', ALL_OCCASION))
  a.ok(inOccasion('chim-cong', GIFT_OCCASIONS[0]))
  a.ok(!inOccasion('chim-cong', GIFT_OCCASIONS[1]))
})

test('metaList joins with a comma', () => {
  a.equal(metaList(GIFT_OCCASIONS[2]), 'Cội Nguồn, Ngọc Đường')
})
