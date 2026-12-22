import test from 'node:test'
import { strict as a } from 'node:assert'
import { SHOWROOM_ADDRESS, needsAddress, orderAddress } from './checkout-address.ts'

test('showroom sends the fixed address and skips validation', () => {
  a.equal(SHOWROOM_ADDRESS, 'Làng Đại Bái, Gia Bình, Bắc Ninh')
  a.equal(needsAddress('showroom'), false)
  a.equal(orderAddress('showroom', ''), SHOWROOM_ADDRESS)
  a.equal(orderAddress('showroom', '12 Láng Hạ, Hà Nội'), SHOWROOM_ADDRESS)
})

test('cod and transfer send what the customer typed and validate it', () => {
  for (const m of ['cod', 'transfer'] as const) {
    a.equal(needsAddress(m), true)
    a.equal(orderAddress(m, '12 Láng Hạ, Hà Nội'), '12 Láng Hạ, Hà Nội')
  }
})

test('switching back restores the typed value (the helper never overwrites it)', () => {
  const typed = '12 Láng Hạ, Hà Nội'
  orderAddress('showroom', typed)
  a.equal(orderAddress('cod', typed), typed)
})
