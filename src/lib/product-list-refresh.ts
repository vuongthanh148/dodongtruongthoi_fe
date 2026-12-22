// Admin UI: after a product or campaign is saved, drop the server's copy of the product list and load it again, so the
// next customer sees the change without waiting. If this fails, the copy still renews itself within a minute.

const CHANGES_THE_LIST = /^\/(products|campaigns|categories)(\/|$)/
const WAIT_MS = 1500 // one save sends several requests: refresh once, after the last

let timer: ReturnType<typeof setTimeout> | undefined

export function changesProductList(method: string | undefined, path: string): boolean {
  return !!method && method !== 'GET' && CHANGES_THE_LIST.test(path)
}

export function scheduleProductListRefresh(url: string, token: string | null): void {
  if (!token || typeof window === 'undefined') return
  clearTimeout(timer)
  timer = setTimeout(async () => {
    try {
      const res = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) await fetch(url)
      else console.warn('Product list refresh failed', res.status)
    } catch (err) {
      console.warn('Product list refresh failed', err)
    }
  }, WAIT_MS)
}
