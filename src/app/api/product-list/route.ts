import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { PRODUCT_LIST_TAG, loadProductList } from '@/lib/product-list'
import { verifyAdmin } from '@/lib/verify-admin'

// Read on every request; the speed comes from the stored copy inside loadProductList.
export const dynamic = 'force-dynamic'

/** Public: the server's copy of the product list. */
export async function GET() {
  try {
    return NextResponse.json(await loadProductList())
  } catch {
    return NextResponse.json({ error: 'product list unavailable' }, { status: 502 })
  }
}

/** Admin only: drops the copy after a change, so the next read asks the backend. */
export async function POST(request: Request) {
  const denied = await verifyAdmin(request)
  if (denied) return NextResponse.json({ error: 'unauthorized' }, { status: denied })
  revalidateTag(PRODUCT_LIST_TAG, { expire: 0 })
  return NextResponse.json({ refreshed: true })
}
