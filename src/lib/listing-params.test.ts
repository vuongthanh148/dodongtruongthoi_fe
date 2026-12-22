import test from 'node:test'
import { strict as a } from 'node:assert'
import { listingCardHref, listingSearch, parseListingParams } from './listing-params.ts'

const p = (s: string) => new URLSearchParams(s)

test('parses occasion and size, unknown values fall back', () => {
  a.deepEqual(parseListingParams(p('occasion=altar-room&size=127x237')), { occasion: 2, size: 1 })
  a.deepEqual(parseListingParams(p('occasion=nope&size=1x1')), { occasion: 0, size: null })
  a.deepEqual(parseListingParams(p('size=155×255')), { occasion: 0, size: 2 })
  a.deepEqual(parseListingParams(null), { occasion: 0, size: null })
})

test('listingSearch keeps other params and drops defaults', () => {
  a.equal(listingSearch('q=coi&occasion=housewarming', 4, 0), 'q=coi&occasion=grand-opening&size=90x170')
  a.equal(listingSearch('occasion=housewarming&size=90x170', 0, null), '')
  a.equal(listingSearch('campaign=tet', 0, 2), 'campaign=tet&size=155x255')
})

test('card links carry the chosen size only', () => {
  a.equal(listingCardHref('chim-cong', 1), '/products/chim-cong?size=127x237')
  a.equal(listingCardHref('chim-cong', null), '/products/chim-cong')
})
