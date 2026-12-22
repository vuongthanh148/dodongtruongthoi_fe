import type { Metadata, Viewport } from 'next'
import { redirect } from 'next/navigation'
import { PreviewClient, type PreviewOption } from '@/components/preview/PreviewClient'
import { SITE_NAME } from '@/lib/constants'
import { parsePreviewQuery } from '@/lib/preview-query'
import { ROOM_SIZES } from '@/lib/room-fit'
import { roomPhoto } from '@/lib/room-photos'
import { shortTitle } from '@/lib/short-title'
import { fetchProductList } from '@/lib/product-list'

export const metadata: Metadata = {
  title: `Xem tranh bằng camera | ${SITE_NAME}`,
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
}

// Lets the page reach under the notch and home bar; the layout then pads with env(safe-area-inset-*).
export const viewport: Viewport = { viewportFit: 'cover' }

export default async function PreviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [query, products] = await Promise.all([searchParams, fetchProductList()])
  const options: PreviewOption[] = products.flatMap((p) => {
    const photos = ROOM_SIZES.map((s) => roomPhoto(p, s.code))
    return photos.every((photo) => photo !== null) ? [{ id: p.id, name: shortTitle(p.title), photos }] : []
  })
  if (options.length === 0) redirect('/products')
  const { id, sizeIndex } = parsePreviewQuery(query, options.map((o) => o.id))
  return <PreviewClient options={options} initialId={id} initialSize={sizeIndex} />
}
