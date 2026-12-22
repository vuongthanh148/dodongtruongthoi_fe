import { NextResponse } from 'next/server'
import { submitToIndexNow } from '@/lib/indexnow'
import { verifyAdmin } from '@/lib/verify-admin'

// POST /api/indexnow/admin  { "urls": ["https://www.dodong.store/products/x"] }
// Auth: "Authorization: Bearer <admin token>" (the token the admin UI stores). The token is verified
// server-side with a cheap authenticated backend GET; only a 2xx lets the submission go through.
export async function POST(request: Request) {
  const denied = await verifyAdmin(request)
  if (denied) return NextResponse.json({ error: denied === 502 ? 'auth check unavailable' : 'unauthorized' }, { status: denied })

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
