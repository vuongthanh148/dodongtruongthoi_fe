// Checkout input rules. Mirror the backend (internal/usecase/order_validation.go), which enforces the same rules.
// No imports, so it also runs under `node --test`.

const MOBILE = /^0(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-9])[0-9]{7}$/
const LANDLINE = /^02[0-9]{9}$/

/**
 * Canonical Vietnamese phone: 10 digits starting with 0 (mobile, 0912015596) or 11 digits starting with 02 (landline).
 * Accepts a leading 0, +84 or 84, with spaces, dots, dashes or brackets as separators. Returns null when invalid.
 */
export function canonicalPhone(raw: string): string | null {
  let s = ''
  const t = raw.trim()
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (c >= '0' && c <= '9') s += c
    else if (c === '+' && i === 0) s += c
    else if (c === ' ' || c === '.' || c === '-' || c === '(' || c === ')' || c === ' ') continue
    else return null
  }
  if (s.startsWith('+84')) s = '0' + s.slice(3)
  else if (s.startsWith('+')) return null
  else if (s.startsWith('84') && s.length >= 11) s = '0' + s.slice(2)
  return MOBILE.test(s) || LANDLINE.test(s) ? s : null
}

/** Display form: "0912 015 596" (mobile) or "0243 123 4567" (landline). */
export function formatPhone(canonical: string): string {
  if (canonical.length === 10) return `${canonical.slice(0, 4)} ${canonical.slice(4, 7)} ${canonical.slice(7)}`
  if (canonical.length === 11) return `${canonical.slice(0, 4)} ${canonical.slice(4, 7)} ${canonical.slice(7)}`
  return canonical
}

export function validatePhone(raw: string): string | null {
  if (raw.trim() === '') return 'Vui lòng nhập số điện thoại.'
  if (canonicalPhone(raw) === null) {
    return 'Số điện thoại chưa đúng. Nhập số Việt Nam, ví dụ 0912 015 596 hoặc +84 912 015 596.'
  }
  return null
}

const collapse = (s: string) => s.trim().split(/\s+/).filter(Boolean).join(' ')

export function normalizeText(s: string): string {
  return collapse(s)
}

export function validateName(raw: string): string | null {
  const name = collapse(raw)
  if (name === '') return 'Vui lòng nhập họ và tên người nhận.'
  const n = [...name].length
  if (n < 2 || n > 100) return 'Họ và tên cần từ 2 đến 100 ký tự.'
  if (!/^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u.test(name)) return "Họ và tên chỉ gồm chữ cái, khoảng trắng và dấu . ' -"
  return null
}

export function validateAddress(raw: string): string | null {
  const addr = collapse(raw)
  if (addr === '') return 'Vui lòng nhập địa chỉ nhận hàng.'
  const n = [...addr].length
  if (n < 5 || n > 300) return 'Địa chỉ cần từ 5 đến 300 ký tự, gồm số nhà, đường, phường/xã, tỉnh/thành.'
  if (!/\p{L}/u.test(addr) || /[\u0000-\u001f\u007f]/.test(addr)) {
    return 'Địa chỉ chưa hợp lệ. Vui lòng nhập số nhà, đường, phường/xã, tỉnh/thành.'
  }
  return null
}
