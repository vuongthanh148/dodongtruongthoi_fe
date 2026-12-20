import { NextResponse } from 'next/server'
import { ADMIN_API_BASE } from '@/lib/api-config'
import { submitToIndexNow } from '@/lib/indexnow'

// POST /api/indexnow/admin  { "urls": ["https://www.dodong.store/products/x"] }
// Auth: "Authorization: Bearer <admin token>" (the token the admin UI stores). The token is verified
// server-side with a cheap authenticated backend GET; only a 2xx lets the submission go through.
export async function POST(request: Request) {
  const auth = request.headers.get('authorization') ?? ''
  if (!/^Bearer\s+\S+/.test(auth)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  let verified = false
  try {
    const check = await fetch(`${ADMIN_API_BASE}/categories`, {
      headers: { Authorization: auth },
      cache: 'no-store',
    })
    verified = check.ok
  } catch {
    return NextResponse.json({ error: 'auth check unavailable' }, { status: 502 })
  }
  if (!verified) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const body = (await request.json().catch(() => ({}))) as { urls?: unknown }
  const urls = Array.isArray(body.urls) ? body.urls.filter((u): u is string => typeof u === 'string') : []
  if (urls.length === 0) return NextResponse.json({ error: 'urls required' }, { status: 400 })

  try {
    const result = await submitToIndexNow(urls)
    return NextResponse.json(result, { status: result.ok ? 200 : result.submitted === 0 ? 400 : 502 })
  } catch {
    return NextResponse.json({ error: 'indexnow unreachable' }, { status: 502 })
  }
}
