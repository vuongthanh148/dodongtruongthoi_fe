// Admin UI: after a save, drop the server's stored copy so the next customer sees the change without waiting.
// Product list: also loads it again. Pages (theme settings, banners, campaigns, customer photos): drop only,
// because every page reads the settings tag through the layout. If a refresh fails, the copy still renews itself within a minute.

const CHANGES_THE_LIST = /^\/(products|campaigns|categories)(\/|$)/
const CHANGES_PAGES = /^\/(settings|banners|customer-photos|campaigns)(\/|$)/
const WAIT_MS = 1500 // one save sends several requests: refresh once, after the last

export function changesProductList(method: string | undefined, path: string): boolean {
  return !!method && method !== 'GET' && CHANGES_THE_LIST.test(path)
}

/** Writes that feed the prerendered pages (theme settings, home banners, campaigns, customer photos). */
export function changesPages(method: string | undefined, path: string): boolean {
  return !!method && method !== 'GET' && CHANGES_PAGES.test(path)
}

function makeScheduler(label: string, reload: boolean) {
  let timer: ReturnType<typeof setTimeout> | undefined
  return (url: string, token: string | null): void => {
    if (!token || typeof window === 'undefined') return
    clearTimeout(timer)
    timer = setTimeout(async () => {
      try {
        const res = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` } })
        if (res.ok) {
          if (reload) await fetch(url)
        } else console.warn(`${label} refresh failed`, res.status)
      } catch (err) {
        console.warn(`${label} refresh failed`, err)
      }
    }, WAIT_MS)
  }
}

// Separate timers, so one kind of save does not cancel the other.
export const scheduleProductListRefresh = makeScheduler('Product list', true)
export const schedulePagesRefresh = makeScheduler('Pages', false)
