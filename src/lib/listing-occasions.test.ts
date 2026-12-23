import test from 'node:test'
import { strict as a } from 'node:assert'
import { ALL_OCCASION, GIFT_OCCASIONS, OCCASIONS, giftOccasions, inOccasion, metaList, occasionIndex } from './listing-occasions.ts'

test('every id appears once', () => {
  const ids = OCCASIONS.map((o) => o.id)
  a.equal(new Set(ids).size, ids.length)
  a.deepEqual(ids, ['all', 'housewarming', 'altar-room', 'longevity', 'grand-opening'])
})

test('labels are exact, and "Treo phòng khách" is gone', () => {
  a.deepEqual(OCCASIONS.map((o) => o.label), ['Tất cả', 'Quà tân gia', 'Tranh phòng thờ', 'Quà mừng thọ', 'Quà khai trương'])
  a.deepEqual(GIFT_OCCASIONS.map((o) => o.meta), ['Cội Nguồn · Ngọc Đường', 'Vinh Quy · Cội Nguồn', 'Cội Nguồn · Ngọc Đường', 'Mã Đáo · Thuận Buồm'])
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
  a.ok(inOccasion({ id: 'anything' }, ALL_OCCASION))
  a.ok(inOccasion({ id: 'chim-cong' }, GIFT_OCCASIONS[0]))
  a.ok(!inOccasion({ id: 'chim-cong' }, GIFT_OCCASIONS[1]))
})

test('metaList joins with a comma', () => {
  a.equal(metaList(GIFT_OCCASIONS[2]), 'Cội Nguồn, Ngọc Đường')
})

const P = (id: string, title: string, occasions?: string[]) => ({ id, title: `Tranh Đồng ${title}`, occasions })

test('the CMS ticks win over the starting choices', () => {
  a.ok(inOccasion(P('chim-cong', 'Chim Công', ['longevity']), GIFT_OCCASIONS[2]))
  a.ok(!inOccasion(P('chim-cong', 'Chim Công', []), GIFT_OCCASIONS[0]))
})

test('with the starting ticks the texts are exactly those of the design', () => {
  const all = [
    P('vinh-quy-bai-to', 'Vinh Quy Bái Tổ', ['altar-room']),
    P('ngoc-duong-phu-quy', 'Ngọc Đường Phú Quý nền đen', ['longevity']),
    P('ma-dao-thanh-cong', 'Mã Đáo Thành Công', ['grand-opening']),
    P('coi-nguon-que-huong', 'Cội Nguồn Quê Hương', ['housewarming', 'altar-room', 'longevity', 'grand-opening']),
    P('thuan-buom-xuoi-gio', 'Thuận Buồm Xuôi Gió', ['grand-opening']),
    P('chim-cong', 'Ngọc Đường Phú Quý', ['housewarming']),
    P('bua-tiec-ly', 'Bữa Tiệc Ly', []),
  ]
  a.deepEqual(giftOccasions(all), GIFT_OCCASIONS)
})

test('an occasion without paintings is left out; no list or an older API keeps the starting choices', () => {
  a.deepEqual(giftOccasions([P('chim-cong', 'Chim Công', ['housewarming'])]).map((o) => o.id), ['housewarming'])
  a.deepEqual(giftOccasions([]), GIFT_OCCASIONS)
  a.deepEqual(giftOccasions([P('chim-cong', 'Chim Công')]), GIFT_OCCASIONS)
})
