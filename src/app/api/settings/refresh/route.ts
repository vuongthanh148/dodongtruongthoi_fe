import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { SETTINGS_TAG } from '@/lib/settings-tag'
import { verifyAdmin } from '@/lib/verify-admin'

/** Admin only: drops the settings copy after a save. Every page reads it through the layout, so this renews them all. */
export async function POST(request: Request) {
  const denied = await verifyAdmin(request)
  if (denied) return NextResponse.json({ error: 'unauthorized' }, { status: denied })
  revalidateTag(SETTINGS_TAG, { expire: 0 })
  return NextResponse.json({ refreshed: true })
}
