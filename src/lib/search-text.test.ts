import test from 'node:test'
import { strict as a } from 'node:assert'
import { matchesAny, matchesSearch, normalizeSearch } from './search-text.ts'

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
