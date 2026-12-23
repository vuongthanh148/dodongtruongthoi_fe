import {
  clearAdminToken,
  getAdminRefreshToken,
  getAdminToken,
  setAdminTokens,
} from '@/lib/admin-auth'
import { ADMIN_API_BASE } from '@/lib/api-config'
import { PRODUCT_LIST_URL } from '@/lib/product-list'
import { changesPages, changesProductList, schedulePagesRefresh, scheduleProductListRefresh } from '@/lib/product-list-refresh'
import { SETTINGS_REFRESH_URL } from '@/lib/settings-tag'

const ADMIN_BASE = ADMIN_API_BASE
let refreshPromise: Promise<boolean> | null = null

function handleUnauthorized(path: string, status: number): void {
  if (status !== 401 || path === '/login' || path === '/refresh') {
    return
  }
  if (typeof window === 'undefined') {
    return
  }

  clearAdminToken()
  if (window.location.pathname !== '/admin/login') {
    const currentPath = `${window.location.pathname}${window.location.search}`
    const next = encodeURIComponent(currentPath)
    window.location.replace(`/admin/login?next=${next}`)
  }
}

async function tryRefreshToken(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise
  }

  refreshPromise = (async () => {
    const refreshToken = getAdminRefreshToken()
    if (!refreshToken) {
      return false
    }

    try {
      const response = await fetch(`${ADMIN_BASE}/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      })

      if (!response.ok) {
        return false
      }

      const json = (await response.json()) as {
        data?: { token?: string; refresh_token?: string }
        token?: string
        refresh_token?: string
      }

      const data = json.data ?? json
      if (!data?.token) {
        return false
      }

      setAdminTokens(data.token, data.refresh_token)
      return true
    } catch {
      return false
    }
  })()

  try {
    return await refreshPromise
  } finally {
    refreshPromise = null
  }
}

// After a successful write, drop the server's stored copies that the write feeds.
function refreshAfterWrite(response: Response, method: string | undefined, path: string): void {
  if (!response.ok) return
  if (changesProductList(method, path)) scheduleProductListRefresh(PRODUCT_LIST_URL, getAdminToken())
  if (changesPages(method, path)) schedulePagesRefresh(SETTINGS_REFRESH_URL, getAdminToken())
}

async function adminFetch(path: string, init?: RequestInit): Promise<Response> {
  const response = await sendAdminRequest(path, init)
  refreshAfterWrite(response, init?.method, path)
  return response
}

async function sendAdminRequest(path: string, init?: RequestInit) {
  const token = getAdminToken()

  const buildHeaders = (accessToken: string | null): HeadersInit => ({
    'Content-Type': 'application/json',
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...init?.headers,
  })

  const response = await fetch(`${ADMIN_BASE}${path}`, {
    ...init,
    headers: buildHeaders(token),
  })

  if (response.status === 401 && path !== '/login' && path !== '/refresh') {
    const refreshed = await tryRefreshToken()
    if (refreshed) {
      const retryToken = getAdminToken()
      const retryResponse = await fetch(`${ADMIN_BASE}${path}`, {
        ...init,
        headers: buildHeaders(retryToken),
      })

      if (retryResponse.status === 401) {
        handleUnauthorized(path, retryResponse.status)
      }
      return retryResponse
    }
  }

  handleUnauthorized(path, response.status)
  return response
}

async function unwrap<T>(response: Response): Promise<T | null> {
  if (!response.ok) {
    return null
  }

  const json = (await response.json()) as { data?: T; success?: boolean }
  if ('data' in json) return (json.data ?? null) as T | null
  return json as T
}

export async function adminGet<T>(path: string): Promise<T | null> {
  try {
    return await unwrap<T>(await adminFetch(path, { cache: 'no-store' } as RequestInit))
  } catch {
    return null
  }
}

export async function adminPost<T>(path: string, body: unknown): Promise<T | null> {
  try {
    return await unwrap<T>(await adminFetch(path, { method: 'POST', body: JSON.stringify(body) }))
  } catch {
    return null
  }
}

async function adminMutateResult<T>(
  method: 'POST' | 'PUT',
  path: string,
  body: unknown
): Promise<{ data: T } | { error: string }> {
  try {
    const response = await adminFetch(path, { method, body: JSON.stringify(body) })
    const json = (await response.json().catch(() => null)) as {
      data?: T
      message?: string
    } | null
    if (!response.ok) {
      return { error: json?.message || `Lỗi máy chủ (${response.status})` }
    }
    return { data: (json && 'data' in json ? json.data : json) as T }
  } catch {
    return { error: 'Không thể kết nối máy chủ' }
  }
}

// Like adminPost, but surfaces the server's `message` on failure (backend returns {success:false,message}).
export async function adminPostResult<T>(path: string, body: unknown): Promise<{ data: T } | { error: string }> {
  return adminMutateResult<T>('POST', path, body)
}

export async function adminPut<T>(path: string, body: unknown): Promise<T | null> {
  try {
    return await unwrap<T>(await adminFetch(path, { method: 'PUT', body: JSON.stringify(body) }))
  } catch {
    return null
  }
}

// Like adminPut, but surfaces the server's `message` on failure (used where the reason must be shown per row).
export async function adminPutResult<T>(path: string, body: unknown): Promise<{ data: T } | { error: string }> {
  return adminMutateResult<T>('PUT', path, body)
}

export async function adminDelete(path: string): Promise<boolean> {
  try {
    const response = await adminFetch(path, { method: 'DELETE' })
    return response.ok
  } catch {
    return false
  }
}

// One call with any method that surfaces the server's `message` on failure.
export async function adminCall<T>(
  method: 'GET' | 'POST' | 'DELETE',
  path: string
): Promise<{ data: T } | { error: string }> {
  try {
    const response = await adminFetch(path, { method, cache: 'no-store' } as RequestInit)
    const json = (await response.json().catch(() => null)) as {
      data?: T
      message?: string
    } | null
    if (!response.ok) {
      return { error: json?.message || `Lỗi máy chủ (${response.status})` }
    }
    return { data: (json && 'data' in json ? json.data : json) as T }
  } catch {
    return { error: 'Không thể kết nối máy chủ' }
  }
}

// Image Library API
export const imageApi = {
  list: () => adminGet<import('@/lib/types').LibraryImage[]>('/images'),
  rename: (id: string, name: string) => adminPut<import('@/lib/types').LibraryImage>(`/images/${id}`, { name }),
  upload: (formData: FormData) => adminUpload<import('@/lib/types').LibraryImage>('/images', formData),
  delete: (id: string) => adminDelete(`/images/${id}`),
}

// Product Image API (join table)
export const productImageApi = {
  list: (productId: string) => adminGet<import('@/lib/types').AdminProductImage[]>(`/products/${productId}/images`),
  attach: (productId: string, imageId: string, attrs: import('@/lib/types').VariantAttr[]) =>
    adminPost<import('@/lib/types').AdminProductImage>(`/products/${productId}/images/attach`, { image_id: imageId, attrs }),
  setAttrs: (productId: string, productImageId: string, attrs: import('@/lib/types').VariantAttr[]) =>
    adminPut(`/products/${productId}/images/${productImageId}/attrs`, { attrs }),
  detach: (productId: string, productImageId: string) =>
    adminDelete(`/products/${productId}/images/${productImageId}`),
}

// Product SKU API
export const skuApi = {
  list: (productId: string) => adminGet<import('@/lib/types').AdminProductSKU[]>(`/products/${productId}/skus`),
  set: (productId: string, skus: Omit<import('@/lib/types').AdminProductSKU, 'id' | 'product_id'>[]) =>
    adminPut(`/products/${productId}/skus`, { skus }),
}

export async function adminUpload<T>(path: string, formData: FormData): Promise<T | null> {
  try {
    const send = async (token: string | null) => fetch(`${ADMIN_BASE}${path}`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    })

    const response = await send(getAdminToken())

    if (response.status === 401) {
      const refreshed = await tryRefreshToken()
      if (refreshed) {
        const retryResponse = await send(getAdminToken())
        if (retryResponse.status === 401) {
          handleUnauthorized(path, retryResponse.status)
        }
        refreshAfterWrite(retryResponse, 'POST', path)
        return await unwrap<T>(retryResponse)
      }
    }

    handleUnauthorized(path, response.status)

    refreshAfterWrite(response, 'POST', path)
    return await unwrap<T>(response)
  } catch {
    return null
  }
}