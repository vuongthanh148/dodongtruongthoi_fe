// IndexNow (Bing, Yandex, etc.). The key file is served statically at ${SITE_URL}/${INDEXNOW_KEY}.txt (public/).
import { SITE_URL } from '@/lib/constants'

export const INDEXNOW_KEY = 'db051e699be897f5aaf8da2177e5ad24'
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'

/** Submit URLs (max 10,000 per call) to IndexNow. Only URLs on SITE_URL are sent. */
export async function submitToIndexNow(urls: string[]): Promise<{ ok: boolean; status: number; submitted: number }> {
  const host = new URL(SITE_URL).host
  const list = [...new Set(urls)].filter((u) => {
    try {
      return new URL(u).host === host
    } catch {
      return false
    }
  })
  if (list.length === 0) return { ok: false, status: 400, submitted: 0 }
  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList: list.slice(0, 10000) }),
  })
  return { ok: res.ok, status: res.status, submitted: list.length }
}

/**
 * Admin UI helper: fire-and-forget IndexNow ping for a saved product (+ the product list).
 * Never throws and never blocks the caller; failures are only console.warn'ed.
 */
export function notifyProductIndexNow(productId: string, token: string | null): void {
  if (!token || !productId || typeof window === 'undefined') return
  const urls = [`${SITE_URL}/products/${encodeURIComponent(productId)}`, `${SITE_URL}/products`]
  void fetch('/api/indexnow/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ urls }),
  })
    .then((res) => {
      if (!res.ok) console.warn('IndexNow ping failed', res.status)
    })
    .catch((err) => console.warn('IndexNow ping failed', err))
}
