'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { CMS_BTN, CmsCard } from '@/components/admin/cms'
import { adminPostResult, adminUpload, productImageApi } from '@/lib/admin-api'
import { frontAttrs, frontOfSize } from '@/lib/front-photo'
import { imgUrl } from '@/lib/image'
import type { AdminProductImage } from '@/lib/types'

/** One straight-on photo per size, used by "Chọn kích thước tranh" and the camera page. Saved at once, like the photo list. */
export function SizePhotos({
  productId,
  sizes,
  images,
  onChange,
}: {
  productId: string
  sizes: { size_code: string; size_label: string }[]
  images: AdminProductImage[]
  onChange: () => Promise<void>
}) {
  const [busy, setBusy] = useState<string | null>(null)

  async function setPhoto(code: string, file: File) {
    setBusy(code)
    const old = frontOfSize(images, code)
    const data = new FormData()
    data.append('file', file)
    data.append('name', `${productId}-${code}-front`)
    const uploaded = await adminUpload<{ id: string }>('/images', data)
    const result = uploaded?.id
      ? await adminPostResult<AdminProductImage>(`/products/${productId}/images/attach`, { image_id: uploaded.id, attrs: frontAttrs(code) })
      : { error: 'không tải được ảnh lên' }
    if ('error' in result) toast.error(`Chưa lưu được ảnh: ${result.error}`)
    // The new photo is in place, so the old one can go. It stays in the library.
    else if (old && !(await productImageApi.detach(productId, old.id))) toast.error('Đã thêm ảnh mới nhưng chưa gỡ được ảnh cũ.')
    else toast.success('Đã lưu ảnh.')
    await onChange()
    setBusy(null)
  }

  return (
    <CmsCard title="Ảnh theo kích thước" sub="Chụp thẳng, đủ bốn góc khung">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {sizes
          .filter((size) => size.size_code)
          .map((size) => {
            const photo = frontOfSize(images, size.size_code)
            return (
              <div key={size.size_code} className="grid min-w-0 gap-2">
                <b className="text-[14px]">{size.size_label}</b>
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imgUrl(photo.url, { w: 480 })} alt={`Ảnh kích thước ${size.size_label}`} className="block h-24 w-full rounded-md bg-[var(--admin-bg)] object-contain" />
                ) : (
                  <div className="grid h-24 place-items-center rounded-md border border-dashed border-[var(--admin-warn)] text-[14px] text-[var(--admin-warn)]">Chưa có ảnh</div>
                )}
                <label className={`${CMS_BTN} cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-[var(--admin-primary)] ${busy !== null ? 'pointer-events-none opacity-60' : ''}`}>
                  {busy === size.size_code ? 'Đang tải…' : photo ? 'Đổi ảnh' : 'Thêm ảnh'}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={busy !== null}
                    aria-label={`${photo ? 'Đổi ảnh' : 'Thêm ảnh'} ${size.size_label}`}
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      e.target.value = ''
                      if (file) void setPhoto(size.size_code, file)
                    }}
                  />
                </label>
              </div>
            )
          })}
      </div>
    </CmsCard>
  )
}
