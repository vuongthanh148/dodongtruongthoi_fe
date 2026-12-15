import test from 'node:test'
import { strict as a } from 'node:assert'
import { attrLabel, attrLabels } from './variant-labels.ts'

test('codes in bg_tone and frame become the approved labels', () => {
  a.equal(attrLabel('bg_tone', 'gold'), 'Nền Vàng')
  a.equal(attrLabel('bg_tone', 'dark'), 'Nền Đen Cổ')
  a.equal(attrLabel('frame', 'carved'), 'Khung Chạm Khắc')
})
test('CMS overrides win; unknown codes and other keys stay as stored', () => {
  a.equal(attrLabel('bg_tone', 'gold', { bgTones: { gold: 'Nền Vàng Đồng' } }), 'Nền Vàng Đồng')
  a.equal(attrLabel('bg_tone', 'teal'), 'Teal')
  a.equal(attrLabel('khung', 'gỗ sồi'), 'Gỗ sồi')
  a.equal(attrLabel('chat_lieu', 'đồng vàng'), 'Đồng vàng')
})
test('attrLabels maps a whole selection', () => {
  a.deepEqual(attrLabels({ bg_tone: 'gold', frame: 'bronze' }), ['Nền Vàng', 'Khung Nâu Đồng'])
  a.deepEqual(attrLabels(undefined), [])
})
