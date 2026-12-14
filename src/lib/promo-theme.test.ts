import test from 'node:test'
import { strict as a } from 'node:assert'
import { promoLabel } from './promo-theme.ts'

test('promo wording follows the active theme', () => {
  a.equal(promoLabel('default'), 'Ưu đãi')
  a.equal(promoLabel('tet'), 'Ưu đãi Tết')
  a.equal(promoLabel('christmas'), 'Ưu đãi Giáng sinh')
  a.equal(promoLabel('dong-dem'), 'Ưu đãi')
  a.equal(promoLabel('unknown'), 'Ưu đãi')
})
