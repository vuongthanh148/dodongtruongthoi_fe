import test, { beforeEach } from 'node:test'
import { strict as a } from 'node:assert'
import {
  getCartItems,
  getSavedProducts,
  lineKey,
  removeCartLine,
  removeSavedProduct,
  restoreCartLine,
  restoreSavedProduct,
  setCartQuantity,
  toggleSavedProduct,
  updateCartLines,
  upsertCartItem,
} from './storage.ts'

// A fake browser: a plain map as localStorage, with switches to make reads or writes throw.
const store = new Map<string, string>()
const flags = { blockRead: false, blockWrite: false }
let events = 0

beforeEach(() => {
  store.clear()
  flags.blockRead = false
  flags.blockWrite = false
  events = 0
  Object.assign(globalThis, {
    window: {
      localStorage: {
        getItem(key: string) {
          if (flags.blockRead) throw new Error('blocked')
          return store.get(key) ?? null
        },
        setItem(key: string, value: string) {
          if (flags.blockWrite) throw new Error('blocked')
          store.set(key, value)
        },
      },
      dispatchEvent() {
        events += 1
        return true
      },
    },
  })
})

const line = (productId: string, quantity = 1, extra: Record<string, unknown> = {}) => ({
  productId,
  quantity,
  unitPrice: 1000,
  ...extra,
})

test('blocked read returns an empty list instead of throwing', () => {
  flags.blockRead = true
  a.deepEqual(getCartItems(), [])
  a.deepEqual(getSavedProducts(), [])
})

test('blocked write returns false, keeps stored data and sends no event', () => {
  upsertCartItem(line('a'))
  const before = store.get('ddtt_cart')
  const eventsBefore = events
  flags.blockWrite = true
  a.equal(upsertCartItem(line('b')), false)
  a.equal(setCartQuantity(lineKey(line('a')), 5), false)
  a.equal(removeCartLine(lineKey(line('a'))), null)
  a.equal(toggleSavedProduct('x'), false)
  a.equal(store.get('ddtt_cart'), before)
  a.equal(events, eventsBefore)
})

test('wrong shape in storage reads as empty or drops bad entries', () => {
  store.set('ddtt_cart', '{"not":"a list"}')
  store.set('ddtt_saved', 'oops')
  a.deepEqual(getCartItems(), [])
  a.deepEqual(getSavedProducts(), [])
  store.set('ddtt_cart', JSON.stringify([null, 3, { productId: 'ok', quantity: 2, unitPrice: 5 }, { quantity: 1 }]))
  a.deepEqual(
    getCartItems().map((i) => i.productId),
    ['ok']
  )
})

test('successful write sends the storage event', () => {
  upsertCartItem(line('a'))
  a.equal(events, 1)
})

test('lineKey ignores option order and treats missing size and options as empty', () => {
  a.equal(
    lineKey({ productId: 'p', sizeId: 's', selectedAttrs: { a: '1', b: '2' } }),
    lineKey({ productId: 'p', sizeId: 's', selectedAttrs: { b: '2', a: '1' } })
  )
  a.equal(lineKey({ productId: 'p' }), lineKey({ productId: 'p', sizeId: '', selectedAttrs: {} }))
  a.notEqual(lineKey({ productId: 'p', sizeId: 's1' }), lineKey({ productId: 'p', sizeId: 's2' }))
})

test('upsert adds quantities for the same line and does not mutate what it read', () => {
  upsertCartItem(line('a', 1, { sizeId: 's', selectedAttrs: { x: '1', y: '2' } }))
  upsertCartItem(line('a', 2, { sizeId: 's', selectedAttrs: { y: '2', x: '1' } }))
  upsertCartItem(line('a', 1, { sizeId: 'other' }))
  const items = getCartItems()
  a.equal(items.length, 2)
  a.equal(items[0].quantity, 3)
})

test('setCartQuantity works by key on the current storage and rejects bad values', () => {
  upsertCartItem(line('a'))
  upsertCartItem(line('b'))
  a.equal(setCartQuantity(lineKey(line('b')), 4), true)
  a.deepEqual(
    getCartItems().map((i) => [i.productId, i.quantity]),
    [['a', 1], ['b', 4]]
  )
  a.equal(setCartQuantity(lineKey(line('b')), 0), false)
  a.equal(setCartQuantity(lineKey(line('b')), 1.5), false)
  a.equal(setCartQuantity(lineKey(line('gone')), 2), false)
})

test('remove then restore puts the line back at the same place with the same quantity', () => {
  upsertCartItem(line('a'))
  upsertCartItem(line('b', 3))
  upsertCartItem(line('c'))
  const removed = removeCartLine(lineKey(line('b')))
  a.ok(removed)
  a.equal(removed.index, 1)
  a.deepEqual(getCartItems().map((i) => i.productId), ['a', 'c'])
  a.equal(restoreCartLine(removed.item, removed.index), true)
  a.deepEqual(getCartItems().map((i) => [i.productId, i.quantity]), [['a', 1], ['b', 3], ['c', 1]])
})

test('restore of the last line works, and restore at a stale index goes to the end', () => {
  upsertCartItem(line('a', 2))
  const removed = removeCartLine(lineKey(line('a')))
  a.ok(removed)
  a.deepEqual(getCartItems(), [])
  upsertCartItem(line('z'))
  a.equal(restoreCartLine(removed.item, 9), true)
  a.deepEqual(getCartItems().map((i) => i.productId), ['z', 'a'])
})

test('restore when the line was added again meanwhile adds the quantities', () => {
  upsertCartItem(line('a', 2))
  const removed = removeCartLine(lineKey(line('a')))
  a.ok(removed)
  upsertCartItem(line('a', 1))
  a.equal(restoreCartLine(removed.item, removed.index), true)
  const items = getCartItems()
  a.equal(items.length, 1)
  a.equal(items[0].quantity, 3)
})

test('removing a missing line gives null', () => {
  a.equal(removeCartLine(lineKey(line('nope'))), null)
})

test('updateCartLines writes only on change and never changes quantity', () => {
  upsertCartItem(line('a', 4))
  const key = lineKey(line('a'))
  const eventsBefore = events
  a.equal(updateCartLines({ [key]: { unitPrice: 1000 } }), true)
  a.equal(events, eventsBefore)
  a.equal(updateCartLines({ [key]: { unitPrice: 2500, variantImageUrl: 'u' } }), true)
  const [item] = getCartItems()
  a.equal(item.unitPrice, 2500)
  a.equal(item.variantImageUrl, 'u')
  a.equal(item.quantity, 4)
})

test('saved: toggle, remove and restore at the same place, no duplicates', () => {
  toggleSavedProduct('a')
  toggleSavedProduct('b')
  toggleSavedProduct('c')
  a.deepEqual(getSavedProducts().map((v) => v.productId), ['c', 'b', 'a'])
  const removed = removeSavedProduct('b')
  a.ok(removed)
  a.equal(removed.index, 1)
  a.equal(restoreSavedProduct(removed.variant, removed.index), true)
  a.deepEqual(getSavedProducts().map((v) => v.productId), ['c', 'b', 'a'])
  // saved again meanwhile: restore must not duplicate
  const again = removeSavedProduct('a')
  a.ok(again)
  toggleSavedProduct('a')
  restoreSavedProduct(again.variant, again.index)
  a.equal(getSavedProducts().filter((v) => v.productId === 'a').length, 1)
  a.equal(removeSavedProduct('missing'), null)
})
