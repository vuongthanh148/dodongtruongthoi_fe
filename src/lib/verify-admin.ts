import { ADMIN_API_BASE } from '@/lib/api-config'

/**
 * Server only: checks "Authorization: Bearer <admin token>" with a cheap authenticated backend GET.
 * Returns null when the token is good, otherwise the HTTP status to answer with.
 */
export async function verifyAdmin(request: Request): Promise<401 | 502 | null> {
  const auth = request.headers.get('authorization') ?? ''
  if (!/^Bearer\s+\S+/.test(auth)) return 401
  try {
    const check = await fetch(`${ADMIN_API_BASE}/categories`, { headers: { Authorization: auth }, cache: 'no-store' })
    return check.ok ? null : 401
  } catch {
    return 502
  }
}
