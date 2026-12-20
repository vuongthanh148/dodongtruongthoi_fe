import { NextResponse } from 'next/server'
import { SITE_URL } from '@/lib/constants'
import { submitToIndexNow } from '@/lib/indexnow'

// POST /api/indexnow  { "urls": ["https://www.dodong.store/cam-nang/x"] }  (or omit urls to submit the whole sitemap)
// Requires header "Authorization: Bearer <INDEXNOW_SUBMIT_TOKEN>"; disabled when the env var is unset.
// Call it from the CMS/backend after an article or product is published or updated.
export async function POST(request: Request) {
  const token = process.env.INDEXNOW_SUBMIT_TOKEN
  if (!token || request.headers.get('authorization') !== `Bearer ${token}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  const body = (await request.json().catch(() => ({}))) as { urls?: unknown }
  let urls = Array.isArray(body.urls) ? body.urls.filter((u): u is string => typeof u === 'string') : []
  if (urls.length === 0) {
    const xml = await (await fetch(`${SITE_URL}/sitemap.xml`, { cache: 'no-store' })).text()
    urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  }
  const result = await submitToIndexNow(urls)
  return NextResponse.json(result, { status: result.ok ? 200 : 502 })
}
