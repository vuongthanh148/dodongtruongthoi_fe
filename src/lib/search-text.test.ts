import test from 'node:test'
import { strict as a } from 'node:assert'
import { matchesAny, matchesSearch, normalizeSearch, productSearchFields } from './search-text.ts'

test('normalizeSearch drops diacritics, case and extra spaces', () => {
  a.equal(normalizeSearch('  Cội   Nguồn '), 'coi nguon')
  a.equal(normalizeSearch('Đại Bái'), 'dai bai')
  a.equal(normalizeSearch('ĐẠI BÁI'), 'dai bai')
  a.equal(normalizeSearch(null), '')
})

test('"coi nguon" finds Cội Nguồn, and the accented query still works', () => {
  a.equal(matchesSearch('Cội Nguồn Quê Hương', 'coi nguon'), true)
  a.equal(matchesSearch('Cội Nguồn Quê Hương', 'cội nguồn'), true)
  a.equal(matchesSearch('Cội Nguồn Quê Hương', 'COI NGUON'), true)
  a.equal(matchesSearch('Mã Đáo Thành Công', 'ma dao'), true)
  a.equal(matchesSearch('Mã Đáo Thành Công', 'dao'), true)
})

test('no match and empty query', () => {
  a.equal(matchesSearch('Chim Công', 'coi nguon'), false)
  a.equal(matchesSearch('Chim Công', '   '), false)
  a.equal(matchesSearch(undefined, 'coi'), false)
})

test('matchesAny checks every field', () => {
  a.equal(matchesAny(['Chim Công', 'Phú quý'], 'phu quy'), true)
  a.equal(matchesAny(['Chim Công', undefined], 'ma dao'), false)
})

test('productSearchFields: old name "chim công" still finds both Ngọc Đường paintings', () => {
  const gold = { id: 'chim-cong', title: 'Tranh Đồng Ngọc Đường Phú Quý', subtitle: null }
  const black = { id: 'ngoc-duong-phu-quy', title: 'Tranh Đồng Ngọc Đường Phú Quý nền đen', subtitle: 'x' }
  const other = { id: 'bua-tiec-ly', title: 'Tranh Đồng Bữa Tiệc Ly', subtitle: null }
  for (const q of ['chim công', 'chim cong', 'Chim Công']) {
    a.equal(matchesAny(productSearchFields(gold), q), true)
    a.equal(matchesAny(productSearchFields(black), q), true)
    a.equal(matchesAny(productSearchFields(other), q), false)
  }
  a.equal(matchesAny(productSearchFields(gold), 'ngoc duong'), true)
})
