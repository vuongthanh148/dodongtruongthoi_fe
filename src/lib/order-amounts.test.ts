import test from 'node:test'
import { strict as a } from 'node:assert'
import { confirmedAmounts, totalChanged } from './order-amounts.ts'

const sent = [
  { productId: 'a', quantity: 2 },
  { productId: 'b', quantity: 1 },
]
const lines = [
  { product_id: 'a', unit_price: 1000, quantity: 2 },
  { product_id: 'b', unit_price: 500, quantity: 1 },
]

test('matching server lines give server unit prices and total', () => {
  a.deepEqual(confirmedAmounts(sent, 2500, lines), { total: 2500, unitPrices: [1000, 500] })
})

test('no valid total hides everything', () => {
  a.deepEqual(confirmedAmounts(sent, null, lines), { total: null, unitPrices: null })
  a.deepEqual(confirmedAmounts(sent, 0, lines), { total: null, unitPrices: null })
  a.deepEqual(confirmedAmounts(sent, Number.NaN, lines), { total: null, unitPrices: null })
})

test('lines that do not match what was sent are not shown, the total is', () => {
  a.deepEqual(confirmedAmounts(sent, 2500, null), { total: 2500, unitPrices: null })
  a.deepEqual(confirmedAmounts(sent, 2500, lines.slice(0, 1)), { total: 2500, unitPrices: null })
  a.deepEqual(confirmedAmounts(sent, 2500, [lines[1], lines[0]]), { total: 2500, unitPrices: null })
  a.deepEqual(confirmedAmounts(sent, 2500, [{ ...lines[0], quantity: 3 }, lines[1]]), { total: 2500, unitPrices: null })
})

test('lines that do not add up to the server total are not shown', () => {
  a.deepEqual(confirmedAmounts(sent, 2600, lines), { total: 2600, unitPrices: null })
})

test('totalChanged only when both are known and differ', () => {
  a.equal(totalChanged(2500, 2500), false)
  a.equal(totalChanged(2500, 2600), true)
  a.equal(totalChanged(null, 2600), false)
  a.equal(totalChanged(2500, null), false)
})
