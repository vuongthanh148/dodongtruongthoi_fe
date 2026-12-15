export function formatVnd(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0
  return `${safeValue.toLocaleString('vi-VN')}đ`
}

export function formatPhone(phone: string): string {
  const clean = phone.replace(/\D/g, '')
  if (clean.length !== 10) {
    return phone
  }
  // Non-breaking spaces (U+00A0): same look as "0912 015 596", but the number never wraps across lines.
  const nb = '\u00A0'
  return `${clean.slice(0, 4)}${nb}${clean.slice(4, 7)}${nb}${clean.slice(7)}`
}
