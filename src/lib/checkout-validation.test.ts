import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canonicalPhone, formatPhone, validateAddress, validateName, validatePhone } from './checkout-validation.ts'

test('phone: valid forms normalise to one canonical number', () => {
  const valid: Record<string, string> = {
    '0912015596': '0912015596',
    '0912.015.596': '0912015596',
    '0912 015 596': '0912015596',
    '0912-015-596': '0912015596',
    '+84912015596': '0912015596',
    '+84 912 015 596': '0912015596',
    '84912015596': '0912015596',
    '+84.912.015.596': '0912015596',
    '0356789012': '0356789012',
    '0702345678': '0702345678',
    '0812345678': '0812345678',
    '0243.123.4567': '02431234567',
  }
  for (const [input, want] of Object.entries(valid)) assert.equal(canonicalPhone(input), want, input)
})

test('phone: invalid numbers are rejected', () => {
  for (const input of ['', '   ', '091201559', '09120155966', '0112345678', '0412345678', '0612345678', '0512345678', 'abc0912015596', '0912 015 59a', '+1 912 015 596', '+849120155', '12345', '00912015596', '0912,015,596']) {
    assert.equal(canonicalPhone(input), null, input)
    assert.notEqual(validatePhone(input), null, input)
  }
})

test('phone: display format', () => {
  assert.equal(formatPhone('0912015596'), '0912.015.596')
  assert.equal(formatPhone('02431234567'), '0243.123.4567')
})

test('name: required and accepts Vietnamese names', () => {
  for (const bad of ['', '   ', ' \t ', '1234', 'A']) assert.notEqual(validateName(bad), null, JSON.stringify(bad))
  for (const ok of ['Nguyễn Văn An', 'Trần Thị Bích Ngọc', 'Đặng Thị Hương', 'Phạm Nguyễn Quỳnh Như', 'Nguyễn Văn A-B', "O'Neil Trần"]) assert.equal(validateName(ok), null, ok)
})

test('address: required and accepts real Vietnamese addresses', () => {
  for (const bad of ['', '     ', 'ab', '12345 678']) assert.notEqual(validateAddress(bad), null, JSON.stringify(bad))
  for (const ok of [
    'Số 12/3, ngõ 45, Đại Bái, Gia Bình, Bắc Ninh',
    'Thôn 3 - xã Đông Hưng, huyện Đông Hưng, tỉnh Thái Bình',
    'Căn hộ A-1205, Tòa Park 7, KĐT Times City, 458 Minh Khai, Hai Bà Trưng, Hà Nội',
    '72 Lê Thánh Tôn, P. Bến Nghé, Q.1, TP. Hồ Chí Minh',
  ]) assert.equal(validateAddress(ok), null, ok)
})
